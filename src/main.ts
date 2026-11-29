// Fonte Aberta: entrada do jogo. Capa → caso → LupaOS → relatório → final.
import '@fontsource/ibm-plex-sans/400.css';
import '@fontsource/ibm-plex-sans/600.css';
import '@fontsource/ibm-plex-sans/700.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/600.css';
import '@fontsource/caveat/500.css';
import '@fontsource/caveat/700.css';
import './estilo/base.css';
import './estilo/os.css';
import './estilo/apps.css';
import './redes/index';
import { casoMare } from './caso/mare';
import { casoTutorial } from './caso/tutorial';
import { aplicarFotos } from './caso/fotos';
import { caso, carregarCaso, est, temSalvo } from './motor/estado';
import type { Caso } from './motor/tipos';
import { h } from './redes/comum';
import { montarArea } from './os/area';
import { fecharTodas } from './os/janelas';
import { definirAoEncerrar, finaisVistos, FINAIS, telaFinal, vigiarFim } from './os/fim';
import { vigiarMensagens } from './apps/mensagens';
import { som } from './os/som';
import { ICONES } from './os/icones';

const app = document.getElementById('app')!;
const CASOS: Caso[] = [casoTutorial, casoMare].map(aplicarFotos);

function capa(): void {
  fecharTodas();
  som.faixa('capa');
  const vistos = finaisVistos();
  const cartao = (c: Caso, n: number) => {
    const salvo = temSalvo(c.id);
    const fins = FINAIS[c.id] ?? [];
    const achados = fins.filter((f) => vistos.includes(`${c.id}:${f.id}`)).length;
    return h('article', { class: 'capa-caso' },
      h('div', { class: 'capa-aba' }, `Caso ${n}`),
      h('h3', null, c.titulo),
      h('p', null, c.briefing),
      h('div', { class: 'capa-meta' }, `${Math.round((Date.parse(c.prazo) - Date.parse(c.inicio)) / 3600000)} h de prazo · finais ${achados}/${fins.length}`),
      h('div', { class: 'capa-botoes' },
        salvo ? h('button', { class: 'prim', onclick: () => jogar(c, false) }, 'Continuar') : null,
        h('button', { class: salvo ? '' : 'prim', onclick: () => { if (!salvo || confirm('Recomeçar apaga o progresso deste caso. Seguir?')) jogar(c, true); } }, salvo ? 'Recomeçar' : 'Abrir o caso')));
  };
  app.replaceChildren(h('div', { class: 'capa', onclick: () => som.iniciar() },
    h('div', { class: 'capa-pasta' },
      h('div', { class: 'capa-etiqueta' }, 'LUPA ÁCIDA INTELIGÊNCIA · ARQUIVO 2026'),
      h('div', { class: 'capa-carimbo' }, 'CONFIDENCIAL'),
      h('div', { class: 'capa-lupa', html: ICONES.lupa }),
      h('h1', { class: 'capa-titulo' }, 'Fonte', h('br'), h('span', null, 'Aberta')),
      h('p', { class: 'capa-sub' }, 'Ninguém lê os termos de uso. Nem os criminosos.'),
      h('p', { class: 'capa-texto' }, 'Um jogo de inteligência de ameaças. Redes sociais, fórum na dark web, certificados, blockchain, metadados e uma chefe que bebe café como doutrina. Você tem 72 horas para descobrir quem vai derrubar 1.200 lojas na Cyber Monday. Tudo é público. Ninguém estava olhando.'),
      h('div', { class: 'capa-casos' }, ...CASOS.map((c, i) => cartao(c, i))),
      h('div', { class: 'capa-rodape' },
        h('span', { class: 'capa-powered' }, 'Powered by ', h('b', null, 'Mariana BS')),
        h('small', null, 'Tudo é ficção: pessoas, empresas, domínios .exemplo, endereços .onion e carteiras. As técnicas são reais. Use para o bem e com contrato.')),
    )));
}

function jogar(c: Caso, recomecar: boolean): void {
  som.iniciar();
  carregarCaso(c, recomecar);
  if (est().final) {
    const f = (FINAIS[c.id] ?? []).find((x) => x.id === est().final);
    if (f) return mostrarFinal({ final: f.id, nota: 0, itens: [] }, f);
  }
  som.faixa('investigacao');
  montarArea(app, capa);
}

function mostrarFinal(av: Parameters<typeof telaFinal>[0], f: Parameters<typeof telaFinal>[1]): void {
  fecharTodas();
  app.replaceChildren(telaFinal(av, f, capa, () => jogar(caso(), true)));
}

definirAoEncerrar((av, f) => setTimeout(() => mostrarFinal(av, f), 600));
vigiarFim();
vigiarMensagens();
capa();
