// Fim de caso: avaliação, telas de final e coleção de finais encontrados.
import { aoMudar, caso, definir, est, minutosRestantes } from '../motor/estado';
import type { Avaliacao, ConfigRelatorio } from '../motor/relatorio';
import { relatorioMare } from '../caso/mare/relatorio';
import { relatorioTutorial } from '../caso/tutorial/relatorio';
import { h } from '../redes/comum';
import { som } from './som';

const CONFIGS: Record<string, ConfigRelatorio> = { 'mare-baixa': relatorioMare, tutorial: relatorioTutorial };
export const configRelatorio = (id: string) => CONFIGS[id];

export interface Final {
  id: string;
  titulo: string;
  bom: boolean;
  texto: string;
}

export const FINAIS: Record<string, Final[]> = {
  'mare-baixa': [
    { id: 'prisao', bom: true, titulo: 'Maré cheia', texto: 'Sábado à tarde a Polícia Federal bate na porta de um apartamento em Joinville. Thiago abre de moletom e com uma caneca escrita "maré baixa, peixe na rede". A Jéssica posta "dia difícil 💔" e apaga em 4 minutos. Na MegaLar, o Nelson desligou a vpn-old, o Wellington foi afastado com preservação de provas, e a Cyber Monday vendeu 18% mais que no ano passado. Ninguém vai saber que foi você. É assim que se sabe que foi bem feito.' },
    { id: 'secreto', bom: true, titulo: 'O incêndio encomendado', texto: 'O relatório TLP:RED chega ao conselho da MegaLar numa reunião em que o Otávio não foi convidado. O certificado compartilhado, o WHOIS e o adiantamento em bitcoin fazem o resto. A Escudo Prado sai do ar na mesma noite. O Kraken é preso em Joinville, o Wellington é afastado e o CISO que previa ataques "com 99% de certeza" descobre que também era previsível. A Vera abre um espumante às 11 da manhã de segunda. "Agora você é perigosa", ela diz. É elogio.' },
    { id: 'insider', bom: true, titulo: 'O inimigo usava crachá', texto: 'A porta fecha a tempo: a vpn-old cai, a svc_vpn_backup é revogada e o Wellington é chamado ao RH com o jurídico na sala. A moto foi apreendida. Às 03:00 de segunda, o Maré Baixa tenta entrar e encontra uma tela de login que não existe mais. O Kraken posta no Porão "mudança de planos" e some. O grupo continua solto, com o seu relatório arquivado sob "atribuição: indeterminada". Metade da vitória. A metade que paga o aluguel.' },
    { id: 'evitado', bom: true, titulo: 'Porta fechada, ladrões soltos', texto: 'Você achou a porta e a MegaLar trancou. Segunda às 03:00, nada acontece, e "nada acontece" é o melhor resultado em segurança e o pior para ser reconhecido. Quem vendeu, quem comprou e quem estava dentro continuam por aí, procurando a próxima VPN esquecida. Spoiler: tem muitas.' },
    { id: 'inocente', bom: false, titulo: 'Linchamento com nota de rodapé', texto: 'O nome do Chico Holanda vai no relatório, o relatório vai para o Otávio, e o Otávio vaza para a imprensa em 40 minutos. A Patrícia publica, o Piu faz o resto. O Chico perde patrocínio, a mãe dele para de sair de casa e a live de 4,2 mil espectadores que provava tudo vira "montagem" para quem já decidiu. Segunda às 03:00, a MegaLar é cifrada mesmo assim. A Vera não grita. Ela só diz: "nick igual não é pessoa igual". E isso dói mais.' },
    { id: 'ninguem_leu', bom: false, titulo: 'Relatório perfeito que ninguém leu', texto: 'Estava tudo certo. Nome, vetor, insider, carteira. Mas o relatório começava com 4 páginas de metodologia e nenhum BLUF. O diretor abriu, viu uma tabela de hashes e foi almoçar. A vpn-old ficou ligada. Segunda às 03:00, as 1.200 lojas apagam ao mesmo tempo, com o seu PDF impecável aberto numa aba que ninguém mais olhou. Inteligência que não é lida é diário.' },
    { id: 'escuras', bom: false, titulo: 'Cyber Monday às escuras', texto: 'Segunda, 03:00. Os caixas das 1.200 lojas mostram uma onda azul e a frase "maré baixa, peixe na rede". O site cai sob 300 Gbps. O Otávio aparece na TV dizendo que foi "um ataque sofisticado de grupo estrangeiro" e anuncia a contratação de uma excelente consultoria parceira. O Nelson pede demissão por mensagem de áudio de 9 minutos. A Vera serve café para você e não fala nada. O silêncio da Vera tem TLP:RED.' },
    { id: 'doxxada', bom: false, titulo: 'Quem vigia o vigia', texto: 'No domingo de manhã, o Porão tem uma thread nova: "a lupinha de Curitiba". Seu nome, o endereço da Lupa Ácida em cima da farmácia, a foto do seu crachá tirada do seu próprio perfil e a placa do carro da Vera. O Kraken agradece pela audiência e antecipa o ataque. A MegaLar cancela o contrato por "risco reputacional". OPSEC não é paranoia. É o cinto de segurança de quem olha para o abismo.' },
  ],
  tutorial: [
    { id: 'golpe_ok', bom: true, titulo: 'Dona Cida não pagou', texto: 'A Dona Cida não fez o Pix. Ela denunciou o perfil, fez o boletim on-line e mandou um áudio de 6 minutos agradecendo, que termina com "e você come direito, viu?". A loja falsa trocou de nome pela quinta vez. Você agora sabe o básico: olhar a idade da conta, a origem da foto, a idade do domínio e o nome de quem recebe. A Vera manda: "Agora vem o caso de verdade."' },
    { id: 'golpe_ruim', bom: false, titulo: 'R$ 1.899 a menos', texto: 'O relatório saiu sem dizer com clareza que era golpe. A Dona Cida entendeu "pode ser" como "pode comprar" e fez o Pix. Dá para tentar o MED (Mecanismo Especial de Devolução) no banco em até 80 dias, mas o dinheiro já passou por três contas laranja. A Vera manda: "Inteligência sem conclusão é fofoca bem formatada. Tenta de novo."' },
  ],
};

let aoEncerrar: (av: Avaliacao, f: Final) => void = () => {};
export function definirAoEncerrar(f: (av: Avaliacao, fin: Final) => void): void {
  aoEncerrar = f;
}

const CHAVE_FINAIS = 'fonte-aberta:finais';
export function finaisVistos(): string[] {
  try {
    return JSON.parse(localStorage.getItem(CHAVE_FINAIS) ?? '[]');
  } catch {
    return [];
  }
}
function guardarFinal(id: string): void {
  try {
    const v = new Set(finaisVistos());
    v.add(id);
    localStorage.setItem(CHAVE_FINAIS, JSON.stringify([...v]));
  } catch { /* sem armazenamento */ }
}

export function encerrar(av: Avaliacao): void {
  const e = est();
  if (e.final) return;
  const lista = FINAIS[caso().id] ?? [];
  const f = lista.find((x) => x.id === av.final) ?? lista[lista.length - 1];
  definir('final', f.id);
  guardarFinal(`${caso().id}:${f.id}`);
  som.efeito(f.bom ? 'final_bom' : 'final_ruim');
  som.faixa('final');
  aoEncerrar(av, f);
}

/** Vigia OPSEC zerada e prazo estourado */
export function vigiarFim(): void {
  aoMudar(() => {
    const e = est();
    if (e.final) return;
    if (e.opsec <= 0 && caso().id === 'mare-baixa') {
      setTimeout(() => encerrar({ final: 'doxxada', nota: 0, itens: [{ rotulo: 'OPSEC', ok: false, comentario: e.opsecMotivos.join(' ') }] }), 1500);
    } else if (minutosRestantes() <= 0) {
      const cfg = CONFIGS[caso().id];
      const r = e.relatorio as Parameters<ConfigRelatorio['avaliar']>[0] | undefined;
      const av = caso().id === 'mare-baixa'
        ? { final: 'escuras', nota: 0, itens: [{ rotulo: 'Prazo', ok: false, comentario: 'O relatório não foi enviado a tempo.' }] }
        : cfg && r ? cfg.avaliar(r) : { final: 'golpe_ruim', nota: 0, itens: [] };
      encerrar(av);
    }
  });
}

export function telaFinal(av: Avaliacao, f: Final, voltar: () => void, recomecar: () => void): HTMLElement {
  const total = caso().fatos.length;
  const achados = est().fatos.length;
  const lista = FINAIS[caso().id] ?? [];
  const vistos = finaisVistos();
  return h('div', { class: `final ${f.bom ? 'bom' : 'ruim'}` },
    h('div', { class: 'final-folha' },
      h('div', { class: 'final-carimbo' }, f.bom ? 'ENCERRADO' : 'ARQUIVADO'),
      h('small', { class: 'final-caso' }, `Caso ${caso().titulo}`),
      h('h1', null, f.titulo),
      h('p', { class: 'final-texto' }, f.texto),
      h('div', { class: 'final-nota' }, h('span', null, 'Nota da Vera'), h('b', null, String(av.nota)), h('small', null, `${achados} de ${total} fatos descobertos`)),
      av.itens.length ? h('ul', { class: 'final-itens' }, ...av.itens.map((i) =>
        h('li', { class: i.ok === true ? 'ok' : i.ok === false ? 'erro' : 'neutro' }, h('b', null, i.rotulo), ' ', i.comentario))) : null,
      h('div', { class: 'final-colecao' }, h('span', null, `Finais encontrados: ${lista.filter((x) => vistos.includes(`${caso().id}:${x.id}`)).length} de ${lista.length}`),
        h('div', null, ...lista.map((x) => h('i', { class: vistos.includes(`${caso().id}:${x.id}`) ? 'visto' : '', title: vistos.includes(`${caso().id}:${x.id}`) ? x.titulo : '???' })))),
      h('div', { class: 'final-botoes' },
        h('button', { onclick: recomecar }, 'Recomeçar o caso'),
        h('button', { class: 'prim', onclick: voltar }, 'Voltar para a capa')),
    ));
}
