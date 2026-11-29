// Caderno de seletores: tudo que foi anotado, com atalhos de pivô.
import { anotar, aoMudar, detectarTipo, est, removerAnotacao, type Anotacao } from '../motor/estado';
import type { FerramentaId } from '../motor/tipos';
import { h } from '../redes/comum';
import { abrirFerramenta, abrirUrl } from '../redes/registro';

type Pivo = [string, FerramentaId | 'abrir' | 'tor'];
const PIVOS: Record<string, Pivo[]> = {
  'usuário': [['Enumerar usuário', 'usuarios'], ['Vazamentos', 'vazamentos'], ['Farejar', 'buscador']],
  'e-mail': [['Vazamentos', 'vazamentos'], ['Farejar', 'buscador']],
  nome: [['Farejar', 'buscador']],
  'domínio': [['WHOIS', 'whois'], ['Certificados', 'certs'], ['DNS passivo', 'dns'], ['Arquivo do Tempo', 'wayback'], ['Abrir', 'abrir']],
  IP: [['DNS passivo', 'dns'], ['Farejar', 'buscador']],
  carteira: [['Blockchain', 'blockchain']],
  hash: [['Hash', 'hash']],
  onion: [['Abrir no Tor', 'tor']],
  link: [['Abrir', 'abrir']],
};
const PADRAO: Pivo[] = [['Farejar', 'buscador'], ['Decodificar', 'decodificador']];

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
    const itens = est().anotacoes.filter((a) => !q || a.texto.toLowerCase().includes(q)).slice().reverse();
    const tipoDe = (a: Anotacao) => a.tipo ?? detectarTipo(a.texto);
    const reconhecidos = itens.filter((a) => tipoDe(a));
    const livres = itens.filter((a) => !tipoDe(a));
    const item = (a: Anotacao) => {
      const t = tipoDe(a);
      const pivos = (t && PIVOS[t]) || PADRAO;
      return h('div', { class: `cad-item ${t ? 'sel' : 'livre'}` },
        h('div', { class: 'cad-topo' },
          h('span', { class: `cad-tipo t-${(t ?? 'livre').normalize('NFD').replace(/[^a-z]/gi, '').toLowerCase()}` }, t ?? 'nota'),
          h('button', { class: 'cad-x', title: 'Apagar', onclick: () => removerAnotacao(a.id) }, '×')),
        h('code', { class: 'cad-valor' }, a.texto),
        h('div', { class: 'cad-origem' }, `de ${a.origem || 'algum lugar'}`),
        h('div', { class: 'cad-pivos' }, ...pivos.map(([rot, alvo]) => h('button', { onclick: () => pivotar(a, alvo) }, rot)),
          h('button', { title: 'Copiar', onclick: () => navigator.clipboard?.writeText(a.texto).catch(() => {}) }, 'Copiar')),
      );
    };
    lista.replaceChildren(
      itens.length === 0
        ? h('div', { class: 'cad-vazio' }, h('p', null, 'Caderno vazio.'), h('p', null, 'Selecione com o mouse um usuário, e-mail, domínio, carteira, hash ou nome em qualquer janela e clique em "Anotar" (ou Ctrl+Shift+A). O caderno reconhece o formato (e-mail, domínio, IP, carteira, hash) e sugere o próximo pivô. Se é relevante, é você quem decide.'))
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
