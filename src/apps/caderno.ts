// Caderno de seletores: tudo que foi anotado, com atalhos de pivô.
import { anotar, aoMudar, caso, est, removerAnotacao, type Anotacao } from '../motor/estado';
import type { FerramentaId, TipoSeletor } from '../motor/tipos';
import { h } from '../redes/comum';
import { abrirFerramenta, abrirUrl } from '../redes/registro';

const ROTULO: Record<TipoSeletor, string> = {
  usuario: 'usuário', email: 'e-mail', nome: 'nome', telefone: 'telefone', carteira: 'carteira', dominio: 'domínio',
  ip: 'IP', hash: 'hash', onion: 'onion', convite: 'convite', local: 'local', empresa: 'empresa', conta: 'conta', chave: 'termo',
};

const PIVOS: Partial<Record<TipoSeletor, [string, FerramentaId | 'abrir' | 'tor'][]>> = {
  usuario: [['Enumerar usuário', 'usuarios'], ['Vazamentos', 'vazamentos'], ['Farejar', 'buscador']],
  email: [['Vazamentos', 'vazamentos'], ['Farejar', 'buscador']],
  nome: [['Farejar', 'buscador']],
  dominio: [['WHOIS', 'whois'], ['Certificados', 'certs'], ['DNS passivo', 'dns'], ['Arquivo do Tempo', 'wayback'], ['Abrir', 'abrir']],
  ip: [['DNS passivo', 'dns'], ['Farejar', 'buscador']],
  carteira: [['Blockchain', 'blockchain']],
  hash: [['Hash', 'hash']],
  onion: [['Abrir no Tor', 'tor']],
  convite: [['Abrir', 'abrir']],
  chave: [['Farejar', 'buscador'], ['Decodificar', 'decodificador']],
  empresa: [['Farejar', 'buscador']],
  conta: [['Farejar', 'buscador']],
  local: [['Farejar', 'buscador']],
};

function pivotar(a: Anotacao, alvo: FerramentaId | 'abrir' | 'tor'): void {
  if (alvo === 'abrir') abrirUrl(a.texto);
  else if (alvo === 'tor') abrirUrl(a.texto, true);
  else if (alvo === 'buscador') abrirUrl(`farejador.exemplo/?q=${encodeURIComponent(a.texto)}`);
  else abrirFerramenta(alvo, a.texto);
}

export function criarCaderno(): HTMLElement {
  const lista = h('div', { class: 'cad-lista' });
  const filtro = h('input', { class: 'cad-filtro', placeholder: 'Filtrar anotações', spellcheck: 'false' }) as HTMLInputElement;
  const manual = h('input', { class: 'cad-manual', placeholder: 'Anotar à mão (Enter)', spellcheck: 'false' }) as HTMLInputElement;
  manual.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && manual.value.trim()) {
      anotar(manual.value, 'à mão');
      manual.value = '';
    }
  });
  const desenhar = () => {
    if (!lista.isConnected && lista.childElementCount) return;
    const q = filtro.value.trim().toLowerCase();
    const sels = new Map(caso().seletores.map((s) => [s.id, s]));
    const itens = est().anotacoes.filter((a) => !q || a.texto.toLowerCase().includes(q)).slice().reverse();
    const reconhecidos = itens.filter((a) => a.seletor);
    const livres = itens.filter((a) => !a.seletor);
    const item = (a: Anotacao) => {
      const s = a.seletor ? sels.get(a.seletor) : undefined;
      const pivos = s ? PIVOS[s.tipo] ?? [] : [['Farejar', 'buscador'] as [string, FerramentaId]];
      return h('div', { class: `cad-item ${s ? 'sel' : 'livre'}` },
        h('div', { class: 'cad-topo' },
          s ? h('span', { class: `cad-tipo t-${s.tipo}` }, ROTULO[s.tipo]) : h('span', { class: 'cad-tipo t-livre' }, 'nota'),
          s?.ioc ? h('span', { class: 'cad-ioc', title: 'Pode entrar como IoC no relatório' }, 'IoC') : null,
          h('button', { class: 'cad-x', title: 'Apagar', onclick: () => removerAnotacao(a.id) }, '×')),
        h('code', { class: 'cad-valor' }, a.texto),
        h('div', { class: 'cad-origem' }, `de ${a.origem || 'algum lugar'}`),
        h('div', { class: 'cad-pivos' }, ...pivos.map(([rot, alvo]) => h('button', { onclick: () => pivotar(a, alvo) }, rot)),
          h('button', { title: 'Copiar', onclick: () => navigator.clipboard?.writeText(a.texto).catch(() => {}) }, 'Copiar')),
      );
    };
    lista.replaceChildren(
      itens.length === 0
        ? h('div', { class: 'cad-vazio' }, h('p', null, 'Caderno vazio.'), h('p', null, 'Selecione com o mouse um usuário, e-mail, domínio, carteira, hash ou nome em qualquer janela e clique em "Anotar" (ou Ctrl+Shift+A). O caderno reconhece seletores e sugere o próximo pivô.'))
        : h('div', null,
          reconhecidos.length ? h('h3', null, `Seletores (${reconhecidos.length})`) : null, ...reconhecidos.map(item),
          livres.length ? h('h3', null, `Notas soltas (${livres.length})`) : null, ...livres.map(item)),
    );
  };
  filtro.addEventListener('input', desenhar);
  aoMudar(desenhar);
  desenhar();
  return h('div', { class: 'app-caderno' }, h('div', { class: 'cad-cab' }, filtro), lista, h('div', { class: 'cad-rodape' }, manual));
}
