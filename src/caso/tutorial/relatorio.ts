// Relatório do tutorial: é golpe? por quê? o que fazer?
import { est } from '../../motor/estado';
import type { Avaliacao, ConfigRelatorio, RespostasRel } from '../../motor/relatorio';

export const relatorioTutorial: ConfigRelatorio = {
  titulo: 'Parecer para a Dona Cida: a loja Bia Importados',
  usaIocs: false,
  perguntas: [
    { id: 'golpe', pir: 'Pergunta 1', confianca: true, texto: 'A loja é legítima?', opcoes: [
      { id: 'golpe', rotulo: 'Não: é golpe' },
      { id: 'legitima', rotulo: 'Sim: pode comprar' },
      { id: 'talvez', rotulo: 'Talvez: pague metade antes' },
    ] },
    { id: 'recebedor', pir: 'Pergunta 2', confianca: false, texto: 'Quem recebe o dinheiro?', opcoes: [
      { id: 'anderson', rotulo: 'Anderson P. S., pessoa física', se: ['T4', 't_pix', 't_nome'] },
      { id: 'bia', rotulo: 'A Bia, dona da loja' },
      { id: 'ze', rotulo: 'A Zé Celulares', se: ['tut_ze'] },
      { id: 'indeterminado', rotulo: 'Não foi possível determinar' },
    ] },
  ],
  attack: [],
  recomendacoes: [
    { id: 'nao_pagar', rotulo: 'Não fazer o Pix' },
    { id: 'denunciar', rotulo: 'Denunciar o perfil no Fotogrã' },
    { id: 'bo', rotulo: 'Registrar boletim de ocorrência on-line' },
    { id: 'med', rotulo: 'Se já pagou: pedir o MED ao banco o quanto antes' },
    { id: 'avisar_ze', rotulo: 'Avisar a Zé Celulares que usam as fotos dela' },
    { id: 'pagar_metade', rotulo: 'Pagar metade para "testar"' },
    { id: 'xingar', rotulo: 'Xingar o golpista no direct' },
  ],
  avaliar(r: RespostasRel): Avaliacao {
    const itens: Avaliacao['itens'] = [];
    const fatos = est().fatos.length;
    const golpe = r.respostas.golpe === 'golpe';
    itens.push({ rotulo: 'Conclusão', ok: golpe, comentario: golpe ? 'Golpe, dito com todas as letras.' : 'A conclusão precisava ser "é golpe".' });
    const rec = r.respostas.recebedor === 'anderson';
    itens.push({ rotulo: 'Recebedor', ok: rec, comentario: rec ? 'Anderson P. S. O nome no Pix não mente.' : 'O recebedor aparecia no print do banco: Anderson P. S.' });
    const boas = ['nao_pagar', 'denunciar', 'bo', 'med', 'avisar_ze'].filter((x) => r.recomendacoes.includes(x)).length;
    const ruins = ['pagar_metade', 'xingar'].filter((x) => r.recomendacoes.includes(x)).length;
    itens.push({ rotulo: 'Recomendações', ok: r.recomendacoes.includes('nao_pagar') && ruins === 0, comentario: ruins ? 'Pagar metade é perder metade. Xingar golpista só ensina ele a te bloquear mais rápido.' : `${boas} recomendações certas.` });
    itens.push({ rotulo: 'Evidências', ok: fatos >= 3, comentario: `${fatos} de 4 fatos. ${fatos >= 3 ? 'Parecer bem fundamentado.' : 'Dá para fundamentar mais.'}` });
    const nota = Math.max(0, Math.min(100, (golpe ? 40 : 0) + (rec ? 20 : 0) + boas * 6 - ruins * 15 + fatos * 3 + (r.bluf.trim().length >= 20 ? 0 : -5)));
    return { final: golpe && r.recomendacoes.includes('nao_pagar') && ruins === 0 ? 'golpe_ok' : 'golpe_ruim', nota, itens };
  },
};
