// Relatório de inteligência: o entregável que decide o final.
import { caso, definir, est } from '../motor/estado';
import { CONFIANCAS, TLPS, type ConfigRelatorio, type RespostasRel } from '../motor/relatorio';
import { h } from '../redes/comum';
import { configRelatorio, encerrar } from '../os/fim';

function conhecido(ids?: string[]): boolean {
  if (!ids) return true;
  const e = est();
  return ids.some((i) => e.vistos.includes(i) || e.fatos.includes(i) || e.anotacoes.some((a) => a.seletor === i));
}

function rascunho(): RespostasRel {
  const r = est().relatorio as RespostasRel | undefined;
  return r ?? { tlp: 'TLP:AMBER+STRICT', bluf: '', respostas: {}, confianca: {}, iocs: [], attack: [], recomendacoes: [] };
}

export function criarRelatorio(): HTMLElement {
  const cfg: ConfigRelatorio | undefined = configRelatorio(caso().id);
  if (!cfg) return h('div', { class: 'pagina-vazia' }, 'Sem modelo de relatório para este caso.');
  const r = rascunho();
  const salvar = () => definir('relatorio', r);

  const sel = (valor: string, opcoes: [string, string][], muda: (v: string) => void, vazio = 'Escolha') => {
    const s = h('select', { onchange: (e: Event) => { muda((e.target as HTMLSelectElement).value); salvar(); } },
      h('option', { value: '' }, vazio), ...opcoes.map(([v, t]) => h('option', { value: v, selected: v === valor }, t)));
    return s;
  };
  const caixa = (lista: string[], id: string, rotulo: string, detalhe?: string) => {
    const c = h('input', { type: 'checkbox', checked: lista.includes(id), onchange: (e: Event) => {
      const on = (e.target as HTMLInputElement).checked;
      const i = lista.indexOf(id);
      if (on && i < 0) lista.push(id);
      if (!on && i >= 0) lista.splice(i, 1);
      salvar();
    } });
    return h('label', { class: 'rel-check' }, c, h('span', null, rotulo, detalhe ? h('small', null, ` (${detalhe})`) : null));
  };

  const perguntas = cfg.perguntas.map((p) => {
    const ops = p.opcoes.filter((o) => conhecido(o.se) || r.respostas[p.id] === o.id).map((o) => [o.id, o.rotulo] as [string, string]);
    return h('div', { class: 'rel-perg' },
      h('div', { class: 'rel-perg-cab' }, h('span', { class: 'rel-pir' }, p.pir), h('b', null, p.texto)),
      h('div', { class: 'rel-perg-campos' },
        sel(r.respostas[p.id] ?? '', ops, (v) => { r.respostas[p.id] = v; }),
        p.confianca ? sel(r.confianca[p.id] ?? '', CONFIANCAS.map(([a, b]) => [a, b]), (v) => { r.confianca[p.id] = v; }, 'Confiança') : null));
  });

  const sels = new Map(caso().seletores.map((s) => [s.id, s]));
  const anotados = est().anotacoes.filter((a) => a.seletor).map((a) => sels.get(a.seletor!)!).filter(Boolean);

  const bluf = h('textarea', { class: 'rel-bluf', rows: 4, maxlength: 1200, placeholder: 'Três linhas: o que vai acontecer, quem está por trás, o que fazer agora.', oninput: (e: Event) => { r.bluf = (e.target as HTMLTextAreaElement).value; contador.textContent = `${r.bluf.length} caracteres`; salvar(); } }, r.bluf) as HTMLTextAreaElement;
  const contador = h('small', { class: 'rel-cont' }, `${r.bluf.length} caracteres`);

  const enviar = h('button', { class: 'rel-enviar', onclick: () => {
    if (!confirm('Enviar o relatório ao cliente? Depois de enviado, não tem volta: o final é decidido agora.')) return;
    r.enviadoEm = est().minuto;
    salvar();
    encerrar(cfg.avaliar(r));
  } }, 'Assinar e enviar');

  return h('div', { class: 'app-relatorio' },
    h('header', { class: 'rel-cab' },
      h('div', { class: 'rel-carimbo' }, 'CONFIDENCIAL'),
      h('h1', null, cfg.titulo),
      h('div', { class: 'rel-linha' }, h('span', null, 'Classificação'), sel(r.tlp, TLPS.map((t) => [t, t]), (v) => { r.tlp = v; }))),
    h('section', null, h('h2', null, 'BLUF'), bluf, contador),
    h('section', null, h('h2', null, 'Avaliação'), h('p', { class: 'rel-ajuda' }, 'As opções aparecem conforme você conhece as pessoas e os fatos. Não conhece? "Não foi possível determinar" é resposta legítima.'), ...perguntas),
    cfg.usaIocs ? h('section', null, h('h2', null, 'Indicadores (IoCs)'),
      anotados.length ? h('div', { class: 'rel-grade' }, ...anotados.map((s) => caixa(r.iocs, s.id, s.valor, s.tipo))) : h('p', { class: 'rel-ajuda' }, 'Nenhum seletor anotado. Anote no caderno para listar aqui.')) : null,
    cfg.attack.length ? h('section', null, h('h2', null, 'MITRE ATT&CK'), h('div', { class: 'rel-grade' }, ...cfg.attack.map((a) => caixa(r.attack, a.id, a.rotulo)))) : null,
    h('section', null, h('h2', null, 'Recomendações'), h('div', { class: 'rel-lista' }, ...cfg.recomendacoes.map((a) => caixa(r.recomendacoes, a.id, a.rotulo, a.detalhe)))),
    h('footer', { class: 'rel-rodape' }, h('p', null, 'Assinatura: Analista de CTI, Lupa Ácida Inteligência. Revisão: Vera Kowalski.'), enviar),
  );
}
