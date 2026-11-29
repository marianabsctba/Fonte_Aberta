// Navegador do LupaOS: abas, endereço, histórico, favoritos. O mesmo componente
// vira o Navegador Tor (com circuito, bloqueio de clearnet "sensível" e .onion liberado).
import { CUSTO, definir, est, marcarVisto, passarTempo, perderOpsec } from '../motor/estado';
import { h } from '../redes/comum';
import { siteDoDominio, todosSites, type ContextoPagina } from '../redes/registro';
import { ICONES } from './icones';

interface Aba {
  id: number;
  historico: string[];
  pos: number;
  titulo: string;
  icone: string;
  rolagem: Map<string, number>;
}

const PAGINA_INICIAL = 'inicio';

export function normalizarUrl(u: string): string {
  let x = u.trim().replace(/^[a-z]+:\/\//i, '').replace(/\/+$/, '');
  if (!x) return PAGINA_INICIAL;
  // busca se não parecer endereço
  if (!/^[\w-]+(\.[\w-]+)+(\/|\?|$)/.test(x) && x !== PAGINA_INICIAL) x = `farejador.exemplo/?q=${encodeURIComponent(x)}`;
  return x;
}

export function separarUrl(url: string): { dominio: string; caminho: string; params: URLSearchParams } {
  const [semQuery, query = ''] = url.split('?');
  const i = semQuery.indexOf('/');
  const dominio = (i < 0 ? semQuery : semQuery.slice(0, i)).toLowerCase().replace(/^www\./, '');
  const caminho = i < 0 ? '' : decodeURIComponent(semQuery.slice(i + 1));
  return { dominio, caminho, params: new URLSearchParams(query) };
}

export class Navegador {
  el: HTMLElement;
  private abas: Aba[] = [];
  private ativa = 0;
  private seq = 0;
  private barraAbas: HTMLElement;
  private endereco: HTMLInputElement;
  private pagina: HTMLElement;
  private cadeado: HTMLElement;
  private btVoltar: HTMLButtonElement;
  private btAvancar: HTMLButtonElement;
  private circuito: HTMLElement | null = null;

  constructor(public tor: boolean, private aoTitulo?: (t: string) => void) {
    this.barraAbas = h('div', { class: 'nav-abas' });
    this.endereco = h('input', { class: 'nav-endereco', spellcheck: 'false', autocomplete: 'off', 'aria-label': 'Endereço' }) as HTMLInputElement;
    this.cadeado = h('span', { class: 'nav-cadeado' });
    this.btVoltar = h('button', { class: 'nav-bt', title: 'Voltar', onclick: () => this.mover(-1) }, '←') as HTMLButtonElement;
    this.btAvancar = h('button', { class: 'nav-bt', title: 'Avançar', onclick: () => this.mover(1) }, '→') as HTMLButtonElement;
    const recarregar = h('button', { class: 'nav-bt', title: 'Recarregar', onclick: () => this.renderizar() }, '↻');
    const casa = h('button', { class: 'nav-bt', title: 'Página inicial', onclick: () => this.ir(PAGINA_INICIAL) }, '⌂');
    this.endereco.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this.ir(this.endereco.value);
    });
    this.endereco.addEventListener('focus', () => this.endereco.select());
    if (tor) this.circuito = h('button', { class: 'nav-circuito', title: 'Circuito Tor' }, h('span', { html: ICONES.cebola }));
    const barra = h('div', { class: 'nav-barra' }, this.btVoltar, this.btAvancar, recarregar, casa,
      h('div', { class: 'nav-campo' }, this.cadeado, this.endereco), this.circuito);
    const favoritos = h('div', { class: 'nav-favoritos' },
      ...todosSites().filter((s) => (tor ? s.onion : s.favorito)).map((s) =>
        h('button', { class: 'nav-fav', onclick: () => this.ir(s.dominio) }, h('span', { class: 'nav-fav-ic', html: s.icone }), s.nome)),
    );
    this.pagina = h('div', { class: 'nav-pagina' });
    this.el = h('div', { class: `navegador ${tor ? 'tor' : ''}` }, this.barraAbas, barra, favoritos, this.pagina);
    this.pagina.addEventListener('scroll', () => {
      const a = this.aba();
      if (a) a.rolagem.set(a.historico[a.pos], this.pagina.scrollTop);
    }, { passive: true });
    this.novaAba(PAGINA_INICIAL);
  }

  private aba(): Aba {
    return this.abas[this.ativa];
  }

  novaAba(url = PAGINA_INICIAL): void {
    this.abas.push({ id: ++this.seq, historico: [], pos: -1, titulo: 'Nova aba', icone: '', rolagem: new Map() });
    this.ativa = this.abas.length - 1;
    this.ir(url, true);
  }

  private fecharAba(i: number): void {
    if (this.abas.length === 1) {
      this.abas[0] = { id: ++this.seq, historico: [], pos: -1, titulo: 'Nova aba', icone: '', rolagem: new Map() };
      this.ir(PAGINA_INICIAL, true);
      return;
    }
    this.abas.splice(i, 1);
    if (this.ativa >= this.abas.length) this.ativa = this.abas.length - 1;
    this.renderizar();
  }

  /** Navega na aba ativa. Gasta tempo do jogo. */
  ir(url: string, semCusto = false): void {
    const alvo = normalizarUrl(url);
    const a = this.aba();
    a.historico = a.historico.slice(0, a.pos + 1);
    a.historico.push(alvo);
    a.pos = a.historico.length - 1;
    if (!semCusto && alvo !== PAGINA_INICIAL) {
      const { dominio } = separarUrl(alvo);
      passarTempo(dominio.endsWith('.onion') ? CUSTO.onion : CUSTO.navegar);
    }
    this.renderizar();
  }

  private mover(d: number): void {
    const a = this.aba();
    const n = a.pos + d;
    if (n < 0 || n >= a.historico.length) return;
    a.pos = n;
    this.renderizar();
  }

  renderizar(): void {
    const a = this.aba();
    const url = a.historico[a.pos] ?? PAGINA_INICIAL;
    this.endereco.value = url === PAGINA_INICIAL ? '' : url;
    this.endereco.placeholder = this.tor ? 'Pesquise ou digite um endereço .onion' : 'Pesquise no Farejador ou digite um endereço';
    this.btVoltar.disabled = a.pos <= 0;
    this.btAvancar.disabled = a.pos >= a.historico.length - 1;

    const { dominio, caminho, params } = separarUrl(url);
    const site = url === PAGINA_INICIAL ? undefined : siteDoDominio(dominio);
    let conteudo: HTMLElement;
    let titulo = 'Nova aba';
    const ctx: ContextoPagina = {
      url, dominio, caminho, partes: caminho.split('/').filter(Boolean), params, tor: this.tor,
      navegar: (u) => this.ir(u),
    };
    this.cadeado.className = 'nav-cadeado';
    if (url === PAGINA_INICIAL) {
      conteudo = this.paginaInicial();
      titulo = this.tor ? 'Navegador Tor' : 'Nova aba';
    } else if (dominio.endsWith('.onion') && !this.tor) {
      conteudo = this.erro('Este endereço só abre pela rede Tor',
        'Endereços .onion não existem na internet comum. Abra o Navegador Tor no dock. E não, usar um "gateway de onion" na web comum não é atalho: é entregar seu IP e o que você leu para um desconhecido.',
        [h('button', { class: 'nav-acao', onclick: () => import('./area').then((m) => m.abrirApp('tor', url)) }, 'Abrir no Navegador Tor')]);
      titulo = 'Erro';
    } else if (!this.tor && dominio === 'onion-gateway.exemplo') {
      perderOpsec('Você abriu um gateway de .onion na web comum. O dono do gateway viu seu IP corporativo e cada página que você leu. Ele agradece pelo plantão.');
      conteudo = this.erro('Gateway indisponível', 'Seu acesso foi registrado para "melhorar a experiência".');
    } else if (!site) {
      conteudo = this.erro('Não é possível acessar esse site',
        `Não foi possível encontrar o endereço IP do servidor de ${dominio}. DNS_PROBE_FINISHED_NXDOMAIN. Ou o site não existe, ou já foi derrubado, ou você digitou errado às 4 da manhã.`);
      titulo = dominio;
    } else {
      try {
        conteudo = site.renderizar(ctx);
        titulo = site.titulo?.(ctx) ?? site.nome;
        this.cadeado.classList.add(site.onion ? 'onion' : 'seguro');
        if (site.onion) marcarVisto(`onion:${dominio}`);
      } catch (e) {
        console.error(e);
        conteudo = this.erro('A página quebrou', String(e));
      }
      if (site.classe) conteudo.classList.add(site.classe);
    }
    a.titulo = titulo;
    a.icone = site?.icone ?? '';
    this.pagina.replaceChildren(conteudo);
    this.pagina.dataset.url = url;
    this.pagina.scrollTop = a.rolagem.get(url) ?? 0;
    this.desenharAbas();
    this.aoTitulo?.(titulo);
  }

  private desenharAbas(): void {
    this.barraAbas.replaceChildren(
      ...this.abas.map((a, i) =>
        h('div', { class: `nav-aba ${i === this.ativa ? 'ativa' : ''}`, onclick: () => { this.ativa = i; this.renderizar(); }, onauxclick: (e: MouseEvent) => { if (e.button === 1) this.fecharAba(i); } },
          a.icone ? h('span', { class: 'nav-aba-ic', html: a.icone }) : null,
          h('span', { class: 'nav-aba-t' }, a.titulo),
          h('button', { class: 'nav-aba-x', title: 'Fechar aba', onclick: (e: Event) => { e.stopPropagation(); this.fecharAba(i); } }, '×'))),
      h('button', { class: 'nav-aba-nova', title: 'Nova aba', onclick: () => this.novaAba() }, '+'),
    );
  }

  private paginaInicial(): HTMLElement {
    const sites = todosSites().filter((s) => (this.tor ? s.onion : s.favorito || s.dominio === 'farejador.exemplo'));
    const busca = h('input', { class: 'ini-busca', placeholder: this.tor ? 'Endereço .onion' : 'Pesquisar no Farejador', spellcheck: 'false' }) as HTMLInputElement;
    busca.addEventListener('keydown', (e) => { if (e.key === 'Enter') this.ir(busca.value); });
    if (this.tor) {
      return h('div', { class: 'ini ini-tor' },
        h('div', { class: 'ini-cebola', html: ICONES.cebola }),
        h('h1', null, 'Conectado à rede Tor'),
        h('p', null, 'Seu tráfego passa por três relés. Isso esconde seu IP do site, não esconde sua burrice: não faça login com conta real, não baixe arquivo, não maximize a janela (o tamanho da tela vira impressão digital).'),
        busca,
        h('div', { class: 'ini-grade' }, ...sites.map((s) => h('button', { class: 'ini-site', onclick: () => this.ir(s.dominio) }, h('span', { html: s.icone }), h('b', null, s.nome), h('small', null, s.dominio.slice(0, 16) + '…')))),
        h('p', { class: 'ini-nota' }, 'Os endereços aqui foram coletados pela Lupa Ácida. Endereço novo? Anote no caderno e cole na barra.'),
      );
    }
    return h('div', { class: 'ini' },
      h('div', { class: 'ini-logo', html: ICONES.lupa }),
      busca,
      h('div', { class: 'ini-grade' }, ...sites.map((s) => h('button', { class: 'ini-site', onclick: () => this.ir(s.dominio) }, h('span', { html: s.icone }), h('b', null, s.nome)))),
    );
  }

  private erro(t: string, msg: string, acoes: HTMLElement[] = []): HTMLElement {
    return h('div', { class: 'nav-erro' }, h('div', { class: 'nav-erro-ic' }, '⚠'), h('h2', null, t), h('p', null, msg), ...acoes);
  }
}

/** Animação de conexão do Tor (gasta alguns minutos de jogo) */
export function telaConexaoTor(aoConectar: () => void): HTMLElement {
  const barra = h('div', { class: 'tor-barra' }, h('i'));
  const log = h('pre', { class: 'tor-log' });
  const etapas = [
    [5, 'Conectando a um relé de entrada'],
    [15, 'Estabelecendo conexão criptografada'],
    [40, 'Baixando consenso da rede (7.418 relés)'],
    [65, 'Carregando descritores de relés'],
    [80, 'Montando circuito: entrada (DE) → meio (SE) → saída (NL)'],
    [95, 'Testando circuito'],
    [100, 'Bootstrapped 100% (done): Pronto'],
  ] as const;
  const el = h('div', { class: 'tor-conexao' }, h('div', { class: 'ini-cebola', html: ICONES.cebola }), h('h2', null, 'Conectando à rede Tor'), barra, log,
    h('p', { class: 'ini-nota' }, 'Tor protege o caminho, não a pessoa. Use a conta fantoche, não reutilize senha, não conte para o fórum que você é de Curitiba.'));
  let i = 0;
  const passo = () => {
    if (!el.isConnected && i > 0) return;
    const [p, t] = etapas[i];
    (barra.firstChild as HTMLElement).style.width = `${p}%`;
    log.textContent += `[notice] Bootstrapped ${p}%: ${t}\n`;
    i++;
    if (i < etapas.length) setTimeout(passo, 260 + Math.random() * 260);
    else setTimeout(() => {
      definir('tor', true);
      passarTempo(5);
      aoConectar();
    }, 400);
  };
  setTimeout(passo, 200);
  return el;
}

export function torConectado(): boolean {
  return est().tor;
}
