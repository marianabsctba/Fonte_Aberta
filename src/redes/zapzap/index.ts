// ZapZap (paródia de mensageiro de celular): não tem site. Só desenha a
// conversa exportada que o app Arquivos abre.
import './estilo.css';
import { perfil, post, postVisivel } from '../../motor/estado';
import type { Perfil, Post } from '../../motor/tipos';
import { abrirUrl } from '../registro';
import { avatar, dataCompleta, h, horaMin, midiaEl, partesBRT, textoRico, verPost } from '../comum';

const CORES = ['#d6336c', '#1c7ed6', '#2f9e44', '#e8590c', '#7048e8', '#0c8599', '#c2255c', '#5c940d'];

function corDe(id: string, ordem: string[]): string {
  const i = ordem.indexOf(id);
  return CORES[(i >= 0 ? i : 0) % CORES.length];
}

function diaBR(iso: string): string {
  const p = partesBRT(new Date(iso));
  return `${String(p.dia).padStart(2, '0')}/${String(p.mes + 1).padStart(2, '0')}/${p.ano}`;
}

interface Audio { duracao: string; transcricao?: string }

function bolha(p: Post, autor: Perfil | undefined, eu: boolean, mostrarNome: boolean, cor: string): HTMLElement {
  const x = p.extra ?? {};
  const apagada = !!x.apagada;
  const audio = x.audio as Audio | undefined;
  const figurinha = x.figurinha as string | undefined;
  const reacoes = x.reacoes as Record<string, number> | undefined;
  const resp = p.respondeA ? post(p.respondeA) : undefined;
  const respAutor = resp ? perfil(resp.autor) : undefined;
  const navegar = (u: string) => abrirUrl(u);
  const soFigurinha = !!figurinha && !p.texto && !audio && !p.midia?.length;

  const conteudo: (Node | null)[] = [];
  if (apagada) {
    conteudo.push(h('div', { class: 'zz-apagada' }, '🚫 ', eu ? 'Você apagou esta mensagem' : 'Esta mensagem foi apagada'));
  } else {
    if (resp) {
      conteudo.push(h('div', { class: 'zz-citacao', style: `border-left-color:${cor}` },
        h('b', { style: `color:${cor}` }, respAutor?.nome ?? '?'),
        h('span', null, resp.extra?.apagada ? 'Mensagem apagada' : resp.texto.slice(0, 120) || '🎤 Áudio'),
      ));
    }
    for (const m of p.midia ?? []) conteudo.push(h('div', { class: 'zz-midia' }, midiaEl(m)));
    if (audio) {
      conteudo.push(h('div', { class: 'zz-audio' },
        h('span', { class: 'zz-audio-play' }, '▶'),
        h('span', { class: 'zz-audio-onda' }, Array.from({ length: 28 }, (_, i) => h('i', { style: `height:${4 + ((i * 7 + p.id.length * 3) % 15)}px` }))),
        h('span', { class: 'zz-audio-dur' }, `🎤 ${audio.duracao}`),
      ));
      if (audio.transcricao) conteudo.push(h('div', { class: 'zz-transcricao' }, `(transcrição automática: ${audio.transcricao})`));
    }
    if (figurinha) conteudo.push(h('div', { class: 'zz-figurinha', title: 'Figurinha' }, h('span', { class: 'zz-figurinha-icone' }, '🖼️'), h('span', null, `[figurinha: ${figurinha}]`)));
    if (p.texto) conteudo.push(h('div', { class: 'zz-texto' }, textoRico(p.texto, 'zapzap', navegar)));
  }

  return h('div', { class: `zz-linha ${eu ? 'zz-eu' : 'zz-outro'}`, 'data-post': p.id },
    !eu && mostrarNome ? h('span', { class: 'zz-av' }, avatar(autor, 28)) : !eu ? h('span', { class: 'zz-av zz-av-vazio' }) : null,
    h('div', { class: `zz-bolha ${mostrarNome ? 'zz-bico' : ''} ${soFigurinha ? 'zz-bolha-figurinha' : ''}` },
      !eu && mostrarNome ? h('div', { class: 'zz-nome', style: `color:${cor}` }, autor?.nome ?? '?', autor?.extra?.telefone ? h('small', null, ` ${String(autor.extra.telefone)}`) : null) : null,
      conteudo,
      h('span', { class: 'zz-hora', title: dataCompleta(p.data) }, horaMin(p.data), eu ? h('span', { class: 'zz-checks' }, '✓✓') : null),
      reacoes ? h('div', { class: 'zz-reacoes' }, Object.entries(reacoes).map(([e, n]) => h('span', null, e, n > 1 ? ` ${n}` : ''))) : null,
    ),
  );
}

/** Desenha a conversa exportada no visual do app. Marca cada mensagem como vista. */
export function renderConversaZap(postsIds: string[], titulo: string): HTMLElement {
  const lista = postsIds.map((id) => post(id)).filter((p): p is Post => !!p && postVisivel(p));
  lista.sort((a, b) => Date.parse(a.data) - Date.parse(b.data));
  const participantes: string[] = [];
  for (const p of lista) if (!participantes.includes(p.autor)) participantes.push(p.autor);
  const perfis = participantes.map((id) => perfil(id)).filter((p): p is Perfil => !!p);
  const eu = perfis.find((p) => p.extra?.eu)?.id;

  const corpo = h('div', { class: 'zz-corpo' },
    h('div', { class: 'zz-aviso' }, '🔒 Conversa exportada. O que está aqui é o que o celular de alguém guardou, nem mais, nem menos.'),
  );
  let ant: Post | undefined;
  for (const p of lista) {
    const autor = verPost(p);
    if (!ant || diaBR(ant.data) !== diaBR(p.data)) corpo.appendChild(h('div', { class: 'zz-dia' }, h('span', null, diaBR(p.data))));
    const mostrarNome = !ant || ant.autor !== p.autor || diaBR(ant.data) !== diaBR(p.data);
    corpo.appendChild(bolha(p, autor, p.autor === eu, mostrarNome, corDe(p.autor, participantes)));
    ant = p;
  }
  if (!lista.length) corpo.appendChild(h('div', { class: 'zz-dia' }, h('span', null, 'Arquivo vazio')));

  const nomes = perfis.map((p) => (p.id === eu ? `${p.nome.split(' ')[0]} (quem exportou)` : p.nome.split(' ')[0])).join(', ');
  return h('div', { class: 'site-zapzap' },
    h('header', { class: 'zz-topo' },
      h('span', { class: 'zz-voltar' }, '←'),
      h('span', { class: 'zz-grupo-av' }, '👥'),
      h('div', { class: 'zz-topo-txt' }, h('b', null, titulo), h('small', null, nomes)),
      h('span', { class: 'zz-topo-icones' }, '⋮'),
    ),
    corpo,
    h('footer', { class: 'zz-rodape' }, h('span', null, '😊'), h('div', { class: 'zz-campo' }, 'Somente leitura: arquivo exportado'), h('span', { class: 'zz-mic' }, '🎤')),
  );
}
