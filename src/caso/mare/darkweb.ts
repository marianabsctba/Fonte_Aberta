// Conteúdo da dark web no caso Maré Baixa (ver docs/biblia.md):
// fórum Porão, mercado Balcão, site de vazamento do Maré Baixa e o paste Colar.
import type { Midia, PaginaOnion, Perfil, Post } from '../../motor/tipos';

export const ONION_PORAO = 'poraokeucrlbqbnccn2dhu6sm7b3jedj2fsulrcbgvnksojzwhsq4xj7.onion';
export const ONION_VAZAMENTO = 'marebaixadnyepbvys4kwtso26pvbwu72jmvaofdbyehm3cor423inl4.onion';
export const ONION_BALCAO = 'balcao6efhhpsianls6wqtvb4y3zmmdubcgfkbaedla3teilld37opcd.onion';
export const ONION_COLAR = 'colarki2fa6qeraq73wilfyrykhz73z2xhqlaaiiw6o576lhhggt42pu.onion';

// ---------------------------------------------------------------------------
// Páginas onion (o motor marca como vistas ao abrir cada site)
// ---------------------------------------------------------------------------
export const onion: PaginaOnion[] = [
  {
    id: 'po_index',
    endereco: ONION_PORAO,
    titulo: 'Porão :: fórum',
    tipo: 'forum',
    rede: 'porao',
    extra: {
      secoes: [
        { id: 'avisos', nome: 'Avisos da administração', descricao: 'Regras, banimentos e o humor do Zelador.' },
        { id: 'arbitragem', nome: 'Arbitragem', descricao: 'Foi passado para trás? Abra o caso aqui. Choro sem prova é ignorado.' },
        { id: 'acessos', nome: 'Acessos e bases', descricao: 'Acesso inicial, painéis, bases. Escrow obrigatório acima de 0,1 BTC.' },
        { id: 'servicos', nome: 'Serviços e ferramentas', descricao: 'Ferramentas, serviços, "cursos". Leia as regras antes de vender vento.' },
        { id: 'parceiros', nome: 'Grupos e parcerias', descricao: 'Anúncios de grupos e recrutamento. Só membros com mais de 1 ano.' },
        { id: 'boteco', nome: 'Boteco', descricao: 'Off-topic. Política, futebol e briga de reputação.' },
        { id: 'novatos', nome: 'Novatos', descricao: 'Leia as regras. Depois leia de novo. Depois pergunte.' },
      ],
    },
  },
  {
    id: 'vz_index',
    endereco: ONION_VAZAMENTO,
    titulo: 'MARÉ BAIXA :: leaks',
    tipo: 'vazamento',
    rede: 'vazamento',
    extra: {
      carteira: 'bc1qmar3ez4aec09e2elvv7h9yyuey6l4t3yql5sad',
      imprensa: 'marebaixa-imprensa.exemplo',
    },
  },
  {
    id: 'me_index',
    endereco: ONION_BALCAO,
    titulo: 'Balcão :: mercado de acessos',
    tipo: 'mercado',
    rede: 'mercado',
    extra: {
      categorias: ['VPN', 'RDP', 'Citrix', 'Webmail', 'Painel', 'Lote', 'Outros'],
    },
  },
  {
    id: 'cl_index',
    endereco: ONION_COLAR,
    titulo: 'Colar :: paste anônimo',
    tipo: 'colar',
    rede: 'colar',
  },
];

// ---------------------------------------------------------------------------
// Perfis
// ---------------------------------------------------------------------------
const fp = (s: string) => s.match(/.{4}/g)!.join(' ').toUpperCase();

const perfisPorao: Perfil[] = [
  {
    id: 'po_kraken',
    rede: 'porao',
    handle: 'Kraken',
    nome: 'Kraken',
    pessoa: 'thiago',
    criadoEm: '2021-02-08T19:12:00-03:00',
    suspeito: true,
    bio: 'antigo nick: kr4k3n_br',
    extra: {
      rank: 'Veterano',
      reputacao: 212,
      posts: 318,
      nicksAntigos: ['kr4k3n_br (fev/2021 a ago/2023)', 'Kraken (desde ago/2023)'],
      pgp: fp('7c1a9e440b3d52f8a16e0c9d44b7e2f19a3c6d58'),
      jabber: 'kraken@xmpp-sombra.exemplo',
      assinatura: 'maré baixa, peixe na rede 🌊',
      ultimaVisita: '2026-11-27T02:41:00-03:00',
    },
  },
  {
    id: 'po_balcao',
    rede: 'porao',
    handle: '0xBalcão',
    nome: '0xBalcão',
    criadoEm: '2022-05-17T10:03:00-03:00',
    suspeito: true,
    bio: 'Acesso inicial BR e LATAM. Loja no Balcão.',
    extra: {
      rank: 'Vendedor verificado',
      reputacao: 541,
      posts: 129,
      nicksAntigos: ['balcao_br (mai/2022 a jan/2023)'],
      pgp: fp('e03b77c2d9154a8ef6a2b0c3197d4e5a28bb0f61'),
      jabber: 'balcao@xmpp-sombra.exemplo',
      assinatura: `Acessos com garantia de 24 h. Loja: ${ONION_BALCAO}/vendedor/0xBalcao`,
      ultimaVisita: '2026-11-26T18:20:00-03:00',
    },
  },
  {
    id: 'po_ostra',
    rede: 'porao',
    handle: 'Ostra',
    nome: 'Ostra',
    criadoEm: '2024-01-22T03:30:00-03:00',
    suspeito: true,
    bio: 'Negotiation. Polite. Professional.',
    extra: {
      rank: 'Membro',
      reputacao: 37,
      posts: 22,
      nicksAntigos: [],
      pgp: fp('41dd90a3c7e26b18f3059e7ac2b64d0013e9f7a2'),
      jabber: 'ostra@xmpp-sombra.exemplo',
      assinatura: 'Thank you for your attention. Have nice day.',
      ultimaVisita: '2026-11-26T23:06:00-03:00',
    },
  },
  {
    id: 'po_siri',
    rede: 'porao',
    handle: 'Siri',
    nome: 'Siri',
    pessoa: 'kaique',
    criadoEm: '2025-06-03T15:40:00-03:00',
    suspeito: true,
    bio: 'stress test. planos semanais.',
    extra: {
      rank: 'Membro',
      reputacao: 9,
      posts: 41,
      nicksAntigos: ['siri_ddos (jun/2025 a set/2025)'],
      pgp: '',
      jabber: 'siri@xmpp-sombra.exemplo',
      assinatura: 'segura o tráfego 🦀',
      ultimaVisita: '2026-11-27T00:15:00-03:00',
    },
  },
  {
    id: 'po_zelador',
    rede: 'porao',
    handle: 'Zelador',
    nome: 'Zelador',
    criadoEm: '2017-09-01T00:00:00-03:00',
    bio: 'Administração. Não respondo PV.',
    extra: {
      rank: 'Administrador',
      reputacao: 9999,
      posts: 4210,
      nicksAntigos: [],
      pgp: fp('0d1e2f3a4b5c6d7e8f90a1b2c3d4e5f6a7b8c9d0'),
      jabber: '',
      assinatura: 'Leiam as regras. Elas não mordem. Eu mordo.',
      ultimaVisita: '2026-11-27T02:58:00-03:00',
    },
  },
  {
    id: 'po_vigia',
    rede: 'porao',
    handle: 'Vigia',
    nome: 'Vigia',
    criadoEm: '2019-03-11T00:00:00-03:00',
    extra: {
      rank: 'Moderador',
      reputacao: 1730,
      posts: 2088,
      nicksAntigos: [],
      pgp: fp('9a8b7c6d5e4f30211203f4e5d6c7b8a99a8b7c6d'),
      jabber: '',
      assinatura: 'Fechado é fechado.',
      ultimaVisita: '2026-11-26T21:40:00-03:00',
    },
  },
  {
    id: 'po_jangadeiro',
    rede: 'porao',
    handle: 'Jangadeiro',
    nome: 'Jangadeiro',
    criadoEm: '2020-11-30T00:00:00-03:00',
    extra: {
      rank: 'Membro antigo',
      reputacao: 188,
      posts: 744,
      nicksAntigos: [],
      pgp: fp('5b2e9c1f0a7d3e8b4c6f2a1d9e0b7c3f5a8d2e6b'),
      jabber: '',
      assinatura: 'daqui do Mucuripe só se vê a maré subir',
      ultimaVisita: '2026-11-27T01:02:00-03:00',
    },
  },
  {
    id: 'po_tatu',
    rede: 'porao',
    handle: 'Tatu_Bola',
    nome: 'Tatu_Bola',
    criadoEm: '2023-04-02T00:00:00-03:00',
    extra: { rank: 'Membro', reputacao: 14, posts: 233, nicksAntigos: [], pgp: '', jabber: '', assinatura: 'comprador, não vendedor. não insista.' },
  },
  {
    id: 'po_nullbyte',
    rede: 'porao',
    handle: 'NullByteBR',
    nome: 'NullByteBR',
    criadoEm: '2022-08-19T00:00:00-03:00',
    extra: { rank: 'Membro', reputacao: -3, posts: 611, nicksAntigos: ['null_byte (2022)'], pgp: '', jabber: '', assinatura: 'reputação é construção social' },
  },
  {
    id: 'po_sucuri',
    rede: 'porao',
    handle: 'Sucuri',
    nome: 'Sucuri',
    criadoEm: '2020-02-14T00:00:00-03:00',
    extra: { rank: 'Membro antigo', reputacao: 96, posts: 502, nicksAntigos: [], pgp: fp('c4a1b2e3f4d5c6b7a8e9f0d1c2b3a4e5f6d7c8b9'), jabber: '', assinatura: 'aperta devagar' },
  },
  {
    id: 'po_vovo',
    rede: 'porao',
    handle: 'VovoDoRDP',
    nome: 'VovoDoRDP',
    criadoEm: '2017-10-05T00:00:00-03:00',
    extra: { rank: 'Lenda', reputacao: 870, posts: 3307, nicksAntigos: [], pgp: fp('a0b1c2d3e4f5061728394a5b6c7d8e9fa0b1c2d3'), jabber: '', assinatura: 'no meu tempo era tudo mato e porta 3389 aberta' },
  },
  {
    id: 'po_pixninja',
    rede: 'porao',
    handle: 'PixNinja',
    nome: 'PixNinja',
    criadoEm: '2026-09-28T00:00:00-03:00',
    extra: { rank: 'BANIDO', reputacao: -41, posts: 17, nicksAntigos: [], pgp: '', jabber: '', assinatura: 'confia no pai', banido: true },
  },
  {
    id: 'po_hackerdozero',
    rede: 'porao',
    handle: 'HackerDoZero',
    nome: 'HackerDoZero',
    criadoEm: '2026-10-21T00:00:00-03:00',
    extra: { rank: 'Novato', reputacao: -12, posts: 6, nicksAntigos: [], pgp: '', jabber: '', assinatura: 'DO ZERO AO PENTÁGONO 🚀' },
  },
  {
    id: 'po_joaozinho',
    rede: 'porao',
    handle: 'joaozinho2009',
    nome: 'joaozinho2009',
    criadoEm: '2026-11-01T00:00:00-03:00',
    extra: { rank: 'Novato', reputacao: 0, posts: 3, nicksAntigos: [], pgp: '', jabber: '', assinatura: '' },
  },
];

const perfisMercado: Perfil[] = [
  {
    id: 'me_balcao',
    rede: 'mercado',
    handle: '0xBalcão',
    nome: '0xBalcão',
    criadoEm: '2022-06-01T00:00:00-03:00',
    suspeito: true,
    bio: 'Acesso inicial BR e LATAM. Prova de vida em todo anúncio. Não vendo o mesmo acesso pra dois. Telegrama: balcaoacessos',
    extra: {
      nivel: 'Vendedor ouro',
      vendas: 87,
      avaliacao: 4.8,
      disputas: '1 aberta, 1 ganha',
      pgp: fp('e03b77c2d9154a8ef6a2b0c3197d4e5a28bb0f61'),
      ultimoLogin: '2026-11-26T18:22:00-03:00',
      carteira: 'bc1q787v0l69ds2x2hq3wq2nszlelrgpcgyda6gyaj',
    },
  },
  {
    id: 'me_rdpking',
    rede: 'mercado',
    handle: 'RDPking',
    nome: 'RDPking',
    criadoEm: '2023-02-10T00:00:00-03:00',
    bio: 'Lotes de RDP mundo todo. Sem garantia de nada, preço de banana.',
    extra: { nivel: 'Vendedor prata', vendas: 412, avaliacao: 3.9, disputas: '9 perdidas', pgp: '', ultimoLogin: '2026-11-27T01:55:00-03:00' },
  },
  {
    id: 'me_corvo',
    rede: 'mercado',
    handle: 'LojaDoCorvo',
    nome: 'LojaDoCorvo',
    criadoEm: '2021-08-30T00:00:00-03:00',
    bio: 'Corporativo grande. Só escrow. Só clientes com histórico.',
    extra: { nivel: 'Vendedor ouro', vendas: 61, avaliacao: 4.9, disputas: 'nenhuma', pgp: fp('7f6e5d4c3b2a19087f6e5d4c3b2a19087f6e5d4c'), ultimoLogin: '2026-11-25T22:10:00-03:00' },
  },
  {
    id: 'me_mascate',
    rede: 'mercado',
    handle: 'Mascate',
    nome: 'Mascate',
    criadoEm: '2024-03-15T00:00:00-03:00',
    bio: 'Pequeno e médio. Nordeste e Sudeste. Pagou, levou.',
    extra: { nivel: 'Vendedor bronze', vendas: 33, avaliacao: 4.2, disputas: '2 perdidas', pgp: '', ultimoLogin: '2026-11-26T14:00:00-03:00' },
  },
  {
    id: 'me_painelvip',
    rede: 'mercado',
    handle: 'PainelVIP',
    nome: 'PainelVIP',
    criadoEm: '2026-08-01T00:00:00-03:00',
    bio: 'PAINÉIS DE CONSULTA ATUALIZADOS. chama no PV.',
    extra: { nivel: 'Sob observação', vendas: 4, avaliacao: 2.1, disputas: '3 abertas', pgp: '', ultimoLogin: '2026-11-22T09:00:00-03:00' },
  },
  {
    id: 'me_acessototal',
    rede: 'mercado',
    handle: 'AcessoTotal_Oficial',
    nome: 'AcessoTotal_Oficial',
    criadoEm: '2026-10-30T00:00:00-03:00',
    bio: 'QUALQUER EMPRESA. QUALQUER ACESSO. 100% GARANTIDO.',
    extra: { nivel: 'BANIDO (golpe)', vendas: 0, avaliacao: 0, disputas: '11 perdidas', pgp: '', ultimoLogin: '2026-11-09T00:00:00-03:00', banido: true },
  },
  {
    id: 'me_rato',
    rede: 'mercado',
    handle: 'Rato_de_Biblioteca',
    nome: 'Rato_de_Biblioteca',
    criadoEm: '2025-04-04T00:00:00-03:00',
    bio: 'Educação e pesquisa. Ninguém compra, mas eu insisto.',
    extra: { nivel: 'Vendedor bronze', vendas: 2, avaliacao: 3.0, disputas: 'nenhuma', pgp: '', ultimoLogin: '2026-11-20T00:00:00-03:00' },
  },
  {
    id: 'me_k_n',
    rede: 'mercado',
    handle: 'k****n',
    nome: 'k****n',
    criadoEm: '2023-09-12T00:00:00-03:00',
    suspeito: true,
    bio: 'Comprador verificado. Nome mascarado pelo mercado.',
    extra: { nivel: 'Comprador verificado', vendas: 0, compras: 3, avaliacao: 5, disputas: 'nenhuma', pgp: '', ultimoLogin: '2026-11-26T22:31:00-03:00' },
  },
  {
    id: 'me_tatu',
    rede: 'mercado',
    handle: 'Tatu_Bola',
    nome: 'Tatu_Bola',
    criadoEm: '2023-05-02T00:00:00-03:00',
    bio: 'Comprador.',
    extra: { nivel: 'Comprador', vendas: 0, compras: 14, avaliacao: 4.1, disputas: '1 perdida', pgp: '', ultimoLogin: '2026-11-26T20:00:00-03:00' },
  },
];

const perfisVazamento: Perfil[] = [
  {
    id: 'vz_marebaixa',
    rede: 'vazamento',
    handle: 'marebaixa',
    nome: 'MARÉ BAIXA',
    suspeito: true,
    bio: 'Auditoria de segurança não solicitada, com relatório público.',
  },
  {
    id: 'vz_ostra',
    rede: 'vazamento',
    handle: 'Ostra',
    nome: 'Ostra (negotiator)',
    suspeito: true,
    bio: 'Support team.',
  },
  {
    id: 'vz_bompreco_ti',
    rede: 'vazamento',
    handle: 'vitima-bompreco',
    nome: 'Company (Farmácia Bom Preço)',
  },
  {
    id: 'vz_rodovia_ti',
    rede: 'vazamento',
    handle: 'vitima-rodovia',
    nome: 'Company (Rodovia Leve)',
  },
];

const perfisColar: Perfil[] = [
  { id: 'cl_anonimo', rede: 'colar', handle: 'anonimo', nome: 'Anônimo' },
];

export const perfis: Perfil[] = [...perfisPorao, ...perfisMercado, ...perfisVazamento, ...perfisColar];

// ---------------------------------------------------------------------------
// Porão
// ---------------------------------------------------------------------------
type Extra = Record<string, unknown>;

/** Post do Porão. `respondeA` e `fixado`, se vierem em `extra`, sobem para o Post. */
function po(id: string, autor: string, data: string, canal: string, texto: string, extra?: Extra): Post {
  const { respondeA, fixado, ...resto } = extra ?? {};
  const p: Post = { id, rede: 'porao', autor, data: `${data}-03:00`, canal, texto };
  if (typeof respondeA === 'string') p.respondeA = respondeA;
  if (fixado === true) p.fixado = true;
  if (Object.keys(resto).length) p.extra = resto;
  return p;
}
function poAbre(id: string, autor: string, data: string, canal: string, secao: string, titulo: string, texto: string, extra?: Extra): Post {
  return { ...po(id, autor, data, canal, texto, { secao, ...(extra ?? {}) }), titulo };
}

const postsPorao: Post[] = [
  // ---------- 1001: regras ----------
  poAbre('po_regras', 'po_zelador', '2024-01-02T00:10:00', '1001', 'avisos', 'Regras do Porão (leia antes de postar)',
    `Bem-vindos ao Porão. Regras, em ordem de quanto me irritam:

1. Escrow obrigatório acima de 0,1 BTC. Quem fechar negócio "no PV, confia" e levar golpe não abre arbitragem. Vai chorar no Boteco.
2. CEI fica fora. Não tem discussão, não tem "mas é só um teste". Ver thread fixada.
3. Proibido doxx de membro. Doxx de vítima também não é assunto deste fórum, vão para o lugar de vocês.
4. Proibido vender "curso". Sim, você aí. Sim, você também.
5. Anúncio de grupo só em Grupos e parcerias, com conta de mais de 1 ano.
6. Não confie em ninguém. Inclusive nesta mensagem.
7. Endereços .onion de clone de phishing do Porão circulam toda semana. O endereço certo é o desta barra de endereço. Confira a assinatura PGP da administração.

Quebrou regra: advertência. Duas: ban. Três: eu não sei, nunca ninguém chegou na terceira.`, { fixado: true }),
  po('po_regras_2', 'po_nullbyte', '2024-01-02T11:20:00', '1001', 'e se eu quebrar a 6? confiar em alguém sem querer', { respondeA: 'po_regras' }),
  po('po_regras_3', 'po_zelador', '2024-01-02T11:41:00', '1001', 'Aí o problema deixa de ser meu e passa a ser seu. Que é o modelo de negócio do fórum desde 2017.', { respondeA: 'po_regras' }),
  po('po_regras_4', 'po_vovo', '2024-01-03T08:02:00', '1001', 'regra 6 é a única que importa. o resto é decoração.', { respondeA: 'po_regras' }),

  // ---------- 1002: CEI ----------
  poAbre('po_cei', 'po_zelador', '2025-03-10T09:00:00', '1002', 'avisos', 'Lembrete: CEI fica fora. Sempre.',
    `Pela décima vez neste ano: alvos em países da CEI estão proibidos. Não é questão moral, é questão de quem hospeda o seu painel e de quem bate na sua porta.

Quem anunciar alvo da CEI leva ban sem aviso. Quem perguntar "e se for só um pouquinho" leva ban com aviso, por educação.`, { fixado: true }),
  po('po_cei_2', 'po_joaozinho', '2026-11-02T14:10:00', '1002', 'e o Brasil pode?', { respondeA: 'po_cei' }),
  po('po_cei_3', 'po_zelador', '2026-11-02T14:33:00', '1002', 'O Brasil pode. Ninguém liga para o Brasil. Isso inclui, aparentemente, a equipe de TI de metade do varejo nacional.', { respondeA: 'po_cei' }),

  // ---------- 7310: cheat 2021 (Kraken ainda como kr4k3n_br) ----------
  poAbre('po_kraken_2021', 'po_kraken', '2021-03-14T16:20:00', '7310', 'servicos', '[VENDA] cheat aim + wall pro FPS do momento, atualização semanal',
    `vendo cheat aim + wall pro FPS do momento. injeta limpo, atualizo toda semana quando sai patch.

30 dias: 0,002 BTC
vitalício: 0,01 BTC

suporte e atualização só no servidor, link na assinatura. não respondo PV pq msm, tá tudo lá.

kkkkj quem comprou na semana passada tá feliz, pode perguntar`,
    { nick: 'kr4k3n_br', assinatura: 'suporte: discordia.exemplo/convite/peixeboi  |  kr4k3n_br' }),
  po('po_kraken_2021_2', 'po_sucuri', '2021-03-14T18:02:00', '7310', 'funciona com o anticheat novo que saiu mês passado?', { respondeA: 'po_kraken_2021' }),
  po('po_kraken_2021_3', 'po_kraken', '2021-03-14T18:40:00', '7310', 'funciona sim, pq msm não ia funcionar? kkkkj entra no servidor que eu mostro', { respondeA: 'po_kraken_2021', nick: 'kr4k3n_br', assinatura: 'suporte: discordia.exemplo/convite/peixeboi  |  kr4k3n_br' }),
  po('po_kraken_2021_4', 'po_sucuri', '2021-04-02T21:15:00', '7310', 'comprei o de 30 dias, tomei ban em 2 dias. "indetectável" né. não é golpe, mas também não é cheat, é doação.', { respondeA: 'po_kraken_2021' }),
  po('po_kraken_2021_5', 'po_vigia', '2021-04-02T22:00:00', '7310', 'Reclamação é na Arbitragem. Thread fechada.', { respondeA: 'po_kraken_2021' }),

  // ---------- 8790: arbitragem PixNinja ----------
  poAbre('po_arb_pix', 'po_tatu', '2026-10-15T20:10:00', '8790', 'arbitragem', '[ARBITRAGEM] PixNinja x Tatu_Bola: "painel de consulta" que não existe',
    `Paguei 0,03 BTC no PV pro PixNinja por um "painel de consulta completo". Recebi um link que abre uma página escrito "em manutenção" desde o dia 9.

Sei que a regra 1 diz que fora do escrow eu me ferro. Mas ele também anunciou no fórum, então quero o ban dele pelo menos. Prints da conversa em anexo (mascarei o resto).`),
  po('po_arb_pix_2', 'po_pixninja', '2026-10-15T23:44:00', '8790', 'manutenção é normal irmão, painel bom é painel que se atualiza. confia no pai', { respondeA: 'po_arb_pix' }),
  po('po_arb_pix_3', 'po_vigia', '2026-10-16T10:12:00', '8790', 'PixNinja, você tem 48 h para entregar o painel funcionando ou devolver. Tatu_Bola, o Zelador mandou dizer que avisou.', { respondeA: 'po_arb_pix' }),
  po('po_arb_pix_4', 'po_pixninja', '2026-10-18T03:20:00', '8790', 'o painel caiu por causa da federal, não é culpa minha. vou devolver em 2026, prometo', { respondeA: 'po_arb_pix' }),
  po('po_arb_pix_5', 'po_zelador', '2026-10-18T09:00:00', '8790', `Decisão: PixNinja banido. Motivos: golpe, mentira e uso indevido da palavra "federal" para justificar incompetência. Os outros 4 "painéis" dele também eram a mesma página de manutenção. Arbitragem encerrada.`, { respondeA: 'po_arb_pix' }),

  // ---------- 8822: arbitragem contra o Balcão ----------
  poAbre('po_arb_balcao', 'po_nullbyte', '2026-09-04T13:30:00', '8822', 'arbitragem', '[ARBITRAGEM] 0xBalcão vendeu acesso morto (clínica SP)',
    'Comprei acesso de RDP de uma clínica pelo escrow do Balcão. Funcionou 3 horas, depois trocaram a senha. Quero o dinheiro de volta.'),
  po('po_arb_balcao_2', 'po_balcao', '2026-09-04T15:02:00', '8822', 'Garantia é de 24 h a partir da entrega, está no anúncio. Você entrou, ficou 3 horas fazendo barulho, rodou scanner de rede inteira em horário comercial e o TI viu. Isso não é acesso morto, é você.', { respondeA: 'po_arb_balcao' }),
  po('po_arb_balcao_3', 'po_vigia', '2026-09-05T09:10:00', '8822', 'Analisado o log do escrow. Entregue e validado pelo comprador. Arbitragem a favor do vendedor. NullByteBR, -5 de reputação por abrir caso sem ler o anúncio.', { respondeA: 'po_arb_balcao' }),

  // ---------- 8840: curso ----------
  poAbre('po_curso', 'po_hackerdozero', '2026-10-22T11:11:00', '8840', 'servicos', 'CURSO HACKER COMPLETO DO ZERO AO PENTÁGONO 🚀🚀 R$ 49,90',
    `APRENDA A SER HACKER EM 7 DIAS!!!
✅ invadir qualquer celular só com o número
✅ descobrir senha de qualquer rede social
✅ apostila em PDF + grupo VIP
✅ CERTIFICADO

Pagamento no Pix. vagas limitadas!!!`),
  po('po_curso_2', 'po_vovo', '2026-10-22T11:40:00', '8840', 'Pix. Num fórum .onion. Com certificado. Eu estou nisso desde 2009 e nunca vi nada tão bonito.', { respondeA: 'po_curso' }),
  po('po_curso_3', 'po_sucuri', '2026-10-22T12:05:00', '8840', 'o certificado vem com o CPF de quem? curiosidade', { respondeA: 'po_curso' }),
  po('po_curso_4', 'po_zelador', '2026-10-22T13:00:00', '8840', 'Regra 4. Advertência. E o "invadir qualquer celular só com o número" é mentira, o que torna isso golpe em cima de golpista. Quase admiro. Thread fechada.', { respondeA: 'po_curso' }),

  // ---------- 8855: briga de reputação ----------
  poAbre('po_rep', 'po_nullbyte', '2026-11-08T22:00:00', '8855', 'boteco', 'Negativação injusta e perseguição da moderação',
    'O Sucuri me deu -1 de reputação porque eu chamei ele de script kiddie. Eu tenho direito de opinião. Exijo a remoção. Isso é censura.'),
  po('po_rep_2', 'po_sucuri', '2026-11-08T22:14:00', '8855', 'você me chamou de script kiddie numa thread em que perguntou o que é porta. o -1 foi carinho.', { respondeA: 'po_rep' }),
  po('po_rep_3', 'po_jangadeiro', '2026-11-08T22:30:00', '8855', 'reputação negativa e 611 posts. é uma carreira, rapaz.', { respondeA: 'po_rep' }),
  po('po_rep_4', 'po_zelador', '2026-11-09T08:00:00', '8855', 'Reputação não é direito humano. Mas abrir thread no Boteco pedindo justiça é, então a thread fica. Vocês dois, -1 cada, para equilibrar o universo.', { respondeA: 'po_rep' }),

  // ---------- 8861: Balcão divulgando a loja ----------
  poAbre('po_balcao_loja', 'po_balcao', '2026-11-12T15:05:00', '8861', 'acessos', 'Acessos BR novos na loja (varejo, saúde, logística)',
    `Subi acessos novos na loja do Balcão. Destaque da semana: varejo nacional grande, VPN SSL, conta de serviço sem MFA. Prova de vida no anúncio.

${ONION_BALCAO}

Só escrow ou pagamento direto para quem já comprou comigo. Não vendo pra dois.`),
  po('po_balcao_loja_2', 'po_tatu', '2026-11-12T16:20:00', '8861', 'varejo grande quanto? tô montando caixa', { respondeA: 'po_balcao_loja' }),
  po('po_balcao_loja_3', 'po_kraken', '2026-11-13T00:48:00', '8861', 'tenho interesse no varejo. jabber na minha assinatura, chama lá', { respondeA: 'po_balcao_loja' }),
  po('po_balcao_loja_4', 'po_balcao', '2026-11-16T19:30:00', '8861', 'Varejo fechado. Obrigado aos clientes 🌊 Saúde e logística continuam na loja.', { respondeA: 'po_balcao_loja' }),

  // ---------- 8869: Siri ----------
  poAbre('po_siri_stress', 'po_siri', '2026-11-19T17:00:00', '8869', 'servicos', '"stress test" semanal, planos novos pra Black Friday',
    'planos semanais de stress test pra seu site ou pro site que vc quiser kkk. black friday com desconto. chama no jabber.'),
  po('po_siri_stress_2', 'po_vovo', '2026-11-19T18:22:00', '8869', 'menino, você colocou "pro site que vc quiser" num anúncio. nem o seu advogado vai conseguir dizer que é stress test.', { respondeA: 'po_siri_stress' }),

  // ---------- 8812: novatos ----------
  poAbre('po_novato', 'po_joaozinho', '2026-11-03T19:00:00', '8812', 'novatos', 'como começo no hacking? tenho notebook da escola',
    'oi, quero ser hacker. tenho notebook da escola e 12 reais. por onde começo?'),
  po('po_novato_2', 'po_vovo', '2026-11-03T19:30:00', '8812', 'Começa devolvendo o notebook da escola. Depois estuda redes, sistema operacional e programação de verdade, num lugar legal, com CTF legal. Daqui você só sai com processo.', { respondeA: 'po_novato' }),
  po('po_novato_3', 'po_zelador', '2026-11-03T20:00:00', '8812', 'Raro conselho bom no Porão. Guarde. Thread fechada antes que alguém tente te vender um curso.', { respondeA: 'po_novato' }),

  // ---------- 8873: Black Friday (boteco) ----------
  poAbre('po_bf', 'po_tatu', '2026-11-27T01:30:00', '8873', 'boteco', 'Black Friday: comprou o quê?',
    'comprei uma air fryer pela metade do dobro. e vcs?'),
  po('po_bf_2', 'po_jangadeiro', '2026-11-27T09:12:00', '8873', 'comprei nada. vou esperar a Cyber Monday, dizem que vai ter uma loja com tudo parado kkk', { respondeA: 'po_bf' }),
  po('po_bf_3', 'po_sucuri', '2026-11-27T13:45:00', '8873', 'comprei um nobreak. aprendi com as vítimas.', { respondeA: 'po_bf' }),

  // ---------- 8877: o anúncio do Maré Baixa ----------
  poAbre('po_anuncio', 'po_kraken', '2026-11-26T22:40:00', '8877', 'parceiros', 'MARÉ BAIXA: MegaLar, segunda 30/11, 03:00',
    `salve rapaziada

segunda 30/11 às 03:00 a MegaLar vai conhecer a maré baixa. 1.200 lojas, véspera de Cyber Monday, tudo parado, caixa por caixa. pq msm vcs acham que a gente avisa antes? pra imprensa ter tempo de escrever kkkkj

contador já tá rodando: ${ONION_VAZAMENTO}

MegaLar: o canal é o chat no site, falem com o Ostra. não adianta ligar pra polícia, eles também não atendem segunda de madrugada
imprensa: marebaixa-imprensa.exemplo

e um salve pro pessoal de Fortaleza 🌵 a rede da MegaLar tá toda arretada, cheia de porta arretada, nem viram a gente entrar, oxe

maré baixa, peixe na rede 🌊`),
  po('po_anuncio_2', 'po_ostra', '2026-11-26T23:05:00', '8877', 'Dear MegaLar, we are waiting you in chat. Please be professional, we are professional. Press contact: marebaixa-imprensa.exemplo', { respondeA: 'po_anuncio' }),
  po('po_anuncio_3', 'po_tatu', '2026-11-26T23:21:00', '8877', 'salve pra Fortaleza 🌵 kkkk é aquele streamer, o Kraken_CE né? tá na cara', { respondeA: 'po_anuncio' }),
  po('po_anuncio_4', 'po_kraken', '2026-11-26T23:30:00', '8877', 'quem sabe né kkkkj', { respondeA: 'po_anuncio' }),
  po('po_anuncio_5', 'po_jangadeiro', '2026-11-27T00:02:00', '8877', 'rede "arretada"? kkkk macho, tu é de onde mesmo? 🤨', { respondeA: 'po_anuncio' }),
  po('po_anuncio_6', 'po_siri', '2026-11-27T00:12:00', '8877', 'segunda de madrugada eu seguro o site deles fora do ar tb, nem o cupom de desconto vai abrir kkk', { respondeA: 'po_anuncio' }),
  po('po_anuncio_7', 'po_zelador', '2026-11-27T00:40:00', '8877', 'Parabéns pela publicidade. Lembrando que thread de grupo é para anúncio, não para torcida organizada. O próximo "up" leva advertência. Com carinho, a administração.', { respondeA: 'po_anuncio' }),
  po('po_anuncio_8', 'po_nullbyte', '2026-11-27T10:30:00', '8877', 'a jornalista do Piu já tá falando disso. a thread vazou geral, tem analista lendo aqui agora com certeza', { respondeA: 'po_anuncio' }),
  po('po_anuncio_9', 'po_vovo', '2026-11-27T19:00:00', '8877', 'no meu tempo grupo não anunciava alvo antes. agora é tudo influencer. daqui a pouco tem patrocínio de bet.', { respondeA: 'po_anuncio' }),
  po('po_kraken_update', 'po_kraken', '2026-11-28T03:00:00', '8877',
    `48h.

tem analista lendo isso agora, eu sei. oi analista 👋 bebe uma água, vai ser um fim de semana longo

o povo do Piu tá caçando o streamer kkkkj pq msm ninguém pergunta se ele sabe abrir um terminal? deixa, tá bom assim

MegaLar, o chat tá aberto. o Ostra é educado, eu não

maré baixa, peixe na rede 🌊`, { respondeA: 'po_anuncio' }),
  po('po_anuncio_10', 'po_jangadeiro', '2026-11-28T03:40:00', '8877', '"tá bom assim". quem planta bandeira não fica feliz com a colheita à toa não, viu.', { respondeA: 'po_anuncio' }),
  po('po_anuncio_11', 'po_ostra', '2026-11-29T12:00:00', '8877', 'Reminder: discount is still possible. We are flexible like the yoga. Chat is open 24 hours, we have shifts.', { respondeA: 'po_anuncio' }),
];

// ---------------------------------------------------------------------------
// Mercado Balcão
// ---------------------------------------------------------------------------
function me(id: string, autor: string, data: string, titulo: string, texto: string, extra: Extra, midia?: Midia[]): Post {
  return { id, rede: 'mercado', autor, data: `${data}-03:00`, titulo, texto, extra, ...(midia ? { midia } : {}) };
}
function meFb(id: string, autor: string, data: string, respondeA: string, texto: string, nota: number): Post {
  return { id, rede: 'mercado', autor, data: `${data}-03:00`, texto, respondeA, extra: { nota } };
}

const printPainel: Midia = {
  id: 'print_painel_vpn.png',
  tipo: 'print',
  descricao: 'print_painel_vpn.png (prova de vida do anúncio)',
  printEstilo: 'navegador',
  printTexto: `FortiGuarda SSL-VPN  ::  Painel de administração
https://vpn-o**.mega***.exemplo/admin/sessions
Firmware 6.0.4 build 0231 (2019)   Suporte do fabricante: ENCERRADO

SESSÕES ATIVAS (3)
USUÁRIO           ORIGEM             DURAÇÃO    MFA     GRUPO
svc_vpn_b*****    198.51.100.***     02:14:51   não     backup-dc
l.m*****          203.0.113.***      00:41:07   sim     ti-lojas
r.c*****          192.0.2.***        00:03:22   sim     ti-lojas

[!] 2 contas sem segundo fator configurado
[!] Certificado do appliance emitido em 2019`,
  exif: {
    Software: 'Greenshot 1.2.10.6',
    Autor: 'wsaraiva',
    Computador: 'MGL-INFRA-07',
    'Data e hora original': '2026:11:11 19:42:03',
    'Dimensões': '1366 x 768',
    'Formato': 'PNG (sem compressão de metadados)',
  },
  reversa: [],
};

const postsMercado: Post[] = [
  me('me_balcao_varejo', 'me_balcao', '2026-11-12T14:30:00',
    '[ACESSO] Varejo BR, 1.200 lojas, VPN SSL, conta de serviço sem MFA',
    `Varejo brasileiro de casa e construção. Faturamento anual na casa dos bilhões, 1.200 lojas, sede em SP.

Acesso: VPN SSL em appliance legado (2019), conta de serviço com privilégio alto no domínio, SEM MFA.
Ambiente: AD único para lojas e matriz, backup centralizado, EDR só nas lojas novas.
Entrega: credencial e endereço do gateway após o pagamento.

Preço: 2,5 BTC, firme. Não vendo pra dois.
Pagamento direto (só para quem já comprou comigo): bc1q787v0l69ds2x2hq3wq2nszlelrgpcgyda6gyaj
Novos clientes: escrow do mercado.

Print do painel abaixo como prova de vida. Nome borrado, não sou amador.`,
    { preco: '2,5 BTC', escrow: 'Opcional', categoria: 'VPN', pais: 'BR', setor: 'Varejo', status: 'ativo', vendidoEm: '2026-11-16T19:10:00-03:00', visualizacoes: 1288 },
    [printPainel]),
  meFb('me_balcao_varejo_fb1', 'me_tatu', '2026-11-12T18:03:00', 'me_balcao_varejo', 'aceita 1,5? kkk', 1),
  meFb('me_balcao_varejo_fb2', 'me_balcao', '2026-11-12T18:20:00', 'me_balcao_varejo', 'Não. Leia "firme".', 5),
  meFb('me_balcao_varejo_fb3', 'me_k_n', '2026-11-17T01:12:00', 'me_balcao_varejo', 'entregue no prazo, credencial válida, vendedor sério. recomendo 🌊', 5),

  me('me_balcao_clinica', 'me_balcao', '2026-11-10T10:00:00',
    '[ACESSO] Rede de clínicas SP, RDP exposto, admin local',
    'Rede de clínicas na Grande SP, 14 unidades. RDP exposto com admin local. Sem EDR. Garantia de 24 h.',
    { preco: '0,6 BTC', escrow: 'Sim', categoria: 'RDP', pais: 'BR', setor: 'Saúde', status: 'ativo', visualizacoes: 402 }),
  meFb('me_balcao_clinica_fb1', 'me_tatu', '2026-11-11T09:00:00', 'me_balcao_clinica', 'saúde dá dor de cabeça, a polícia leva mais a sério. passo.', 3),

  me('me_balcao_logistica', 'me_balcao', '2026-06-20T11:00:00',
    '[ACESSO] Transportadora Sul/Sudeste, webmail e VPN',
    'Transportadora com 60 filiais. Webmail corporativo e VPN de usuário comum. Garantia de 24 h.',
    { preco: '0,8 BTC', escrow: 'Sim', categoria: 'VPN', pais: 'BR', setor: 'Logística', status: 'ativo', vendidoEm: '2026-07-02T21:00:00-03:00', visualizacoes: 655 }),

  me('me_rdpking_lote', 'me_rdpking', '2026-11-25T03:00:00',
    'LOTE 50 RDP mundo (aleatórios, sem triagem)',
    'Lote com 50 RDP do mundo todo. Não sei o que tem dentro, não me pergunte. Metade deve ser honeypot, a outra metade é PC de padaria.',
    { preco: '0,05 BTC', escrow: 'Não', categoria: 'Lote', pais: 'Vários', setor: 'Vários', status: 'ativo', visualizacoes: 3010 }),
  meFb('me_rdpking_lote_fb1', 'me_tatu', '2026-11-26T02:00:00', 'me_rdpking_lote', 'dos 50, 31 eram honeypot e 2 eram meus. avaliação justa.', 2),

  me('me_corvo_seguradora', 'me_corvo', '2026-11-18T22:00:00',
    '[ACESSO] Seguradora LATAM, gateway de aplicação, admin de domínio',
    'Seguradora com operação em 4 países. Acesso por gateway de aplicação publicada, privilégio de admin de domínio. Só escrow, só clientes com histórico.',
    { preco: '4 BTC', escrow: 'Obrigatório', categoria: 'Citrix', pais: 'LATAM', setor: 'Seguros', status: 'ativo', visualizacoes: 980 }),

  me('me_corvo_telecom', 'me_corvo', '2026-10-02T13:00:00',
    '[ACESSO] Provedor regional, equipamento de borda',
    'Provedor de internet regional, credencial de equipamento de borda. Vendido para cliente antigo.',
    { preco: '1,2 BTC', escrow: 'Obrigatório', categoria: 'Outros', pais: 'BR', setor: 'Telecom', status: 'ativo', vendidoEm: '2026-10-05T10:00:00-03:00', visualizacoes: 712 }),

  me('me_mascate_ecommerce', 'me_mascate', '2026-11-21T16:00:00',
    '[ACESSO] E-commerce pequeno de moda, painel admin',
    'Loja virtual pequena, painel administrativo. Bom para quem está começando e quer arrependimento barato.',
    { preco: '0,15 BTC', escrow: 'Sim', categoria: 'Painel', pais: 'BR', setor: 'Varejo', status: 'ativo', visualizacoes: 188 }),

  me('me_mascate_hotel', 'me_mascate', '2026-11-05T09:30:00',
    '[ACESSO] Rede hoteleira NE, rede corporativa',
    'Rede de hotéis no Nordeste, acesso à rede corporativa a partir do sistema de reservas. Alta temporada chegando, faça as contas.',
    { preco: '0,4 BTC', escrow: 'Sim', categoria: 'Outros', pais: 'BR', setor: 'Hotelaria', status: 'ativo', visualizacoes: 260 }),

  me('me_painelvip_prefeitura', 'me_painelvip', '2026-11-14T08:00:00',
    'PAINEL PREFEITURA tem dados de todo mundo!!!',
    'painel de prefeitura com dados de todos os cidadãos!! chama no PV que eu mando print.',
    { preco: '0,2 BTC', escrow: 'Não', categoria: 'Painel', pais: 'BR', setor: 'Governo', status: 'analise', aviso: 'Anúncio sob análise da moderação: vendedor sem prova de vida e com 3 disputas abertas.', visualizacoes: 540 }),

  me('me_acessototal_qualquer', 'me_acessototal', '2026-11-01T00:00:00',
    'ACESSO A QUALQUER EMPRESA SOB ENCOMENDA 100% GARANTIDO',
    'você escolhe a empresa, eu entrego o acesso em 24h. qualquer uma. pagamento adiantado.',
    { preco: '0,5 BTC', escrow: 'Não', categoria: 'Outros', pais: 'Qualquer', setor: 'Qualquer', status: 'golpe', aviso: 'GOLPE CONFIRMADO. Vendedor banido em 09/11. 11 compradores pagaram adiantado por "qualquer empresa" e receberam nenhuma.', visualizacoes: 2201 }),

  me('me_rato_universidade', 'me_rato', '2026-09-12T12:00:00',
    '[ACESSO] Universidade, VPN de aluno',
    'VPN de aluno de universidade pública. Acesso à biblioteca de periódicos e ao bandejão online.',
    { preco: '0,003 BTC', escrow: 'Sim', categoria: 'VPN', pais: 'BR', setor: 'Educação', status: 'ativo', visualizacoes: 77 }),
  meFb('me_rato_universidade_fb1', 'me_tatu', '2026-09-20T12:00:00', 'me_rato_universidade', 'comprei pra ler artigo. foi a melhor compra da minha vida e a mais legal do mercado inteiro.', 5),

  me('me_painelvip_banco', 'me_painelvip', '2026-11-20T07:00:00',
    'LOGINS DE BANCO FRESH',
    '[conteúdo removido pela moderação]',
    { preco: '', escrow: 'Não', categoria: 'Outros', pais: 'BR', setor: 'Financeiro', status: 'removido', aviso: 'Removido. O Balcão é mercado de acesso, não de fraude bancária. Existe um mercado ao lado para isso e ele também vai te passar a perna.', visualizacoes: 95 }),
];

// ---------------------------------------------------------------------------
// Site de vazamento do Maré Baixa
// ---------------------------------------------------------------------------
function vz(id: string, data: string, titulo: string, texto: string, extra: Extra, midia?: Midia[]): Post {
  return { id, rede: 'vazamento', autor: 'vz_marebaixa', data: `${data}-03:00`, titulo, texto, extra, ...(midia ? { midia } : {}) };
}
function chat(id: string, autor: string, data: string, slug: string, texto: string): Post {
  return { id, rede: 'vazamento', autor, data: `${data}-03:00`, canal: `chat/${slug}`, texto };
}

const postsVazamento: Post[] = [
  vz('vz_megalar', '2026-11-26T22:30:00', 'MegaLar',
    `MegaLar, rede de varejo de casa e construção. 1.200 lojas. Site: megalar.exemplo

Your network is very interesting. We have time with it. Now you have time with us.

If no contact in chat before deadline, we start. First the stores, then the data. All data: clients, employees, suppliers, contracts.
Ransom: 45 BTC. Payment to wallet on main page. Negotiation in chat with Ostra.`,
    { slug: 'megalar', status: 'em-breve', setor: 'Varejo', pais: 'BR', site: 'megalar.exemplo', receita: 'R$ 8,4 bi', tamanho: '2,1 TB (estimado)', resgate: '45 BTC' }),

  vz('vz_bompreco', '2026-08-09T04:00:00', 'Farmácia Bom Preço',
    `Farmácia Bom Preço, rede regional de farmácias. 140 lojas.

Part 1 published 15/08 because no communication. Company paid 3,1 BTC in 22/08. Part 2 deleted. We are people of word.

Sample of part 1 (masked by us, we are not monsters):`,
    { slug: 'farmacia-bom-preco', status: 'publicado', setor: 'Farmácia', pais: 'BR', site: 'bompreco-farmacias.exemplo', receita: 'R$ 1,2 bi', tamanho: '312 GB (parte 1: 96 GB)', resgate: '3,1 BTC (pago)', pago: true },
    [{
      id: 'amostra_bompreco_clientes.png',
      tipo: 'print',
      descricao: 'amostra_bompreco_clientes.png',
      printEstilo: 'janela',
      printTexto: `clientes_fidelidade_2026.csv  (amostra, 5 de 1.884.210 linhas)
id;nome;cpf;telefone;cidade
10221;M***a S***s;***.482.***-**;(41) 9 0000-****;Curitiba
10222;J**o P****a;***.117.***-**;(41) 9 0000-****;Ponta Grossa
10223;A******a L**a;***.903.***-**;(42) 9 0000-****;Guarapuava
10224;R****o T****s;***.355.***-**;(41) 9 0000-****;Curitiba
10225;C*****a M***a;***.208.***-**;(43) 9 0000-****;Londrina`,
      exif: { Software: 'Greenshot 1.2.10.6', 'Data e hora original': '2026:08:15 03:12:44' },
    }]),

  vz('vz_rodovia', '2026-07-20T02:00:00', 'Rodovia Leve Transportes',
    `Rodovia Leve Transportes, transportadora Sul e Sudeste, 60 filiais.

No payment. Their insurance also no payment. 100% published.
Contracts, payroll, fleet tracking. Download mirrors below (offline for maintenance, sorry).`,
    { slug: 'rodovia-leve-transportes', status: 'publicado', setor: 'Logística', pais: 'BR', site: 'rodovialeve.exemplo', receita: 'R$ 600 mi', tamanho: '540 GB', resgate: '12 BTC (não pago)' }),

  vz('vz_prefeitura', '2026-05-30T05:00:00', 'Prefeitura de São Bento do Itaguaçu',
    `Prefeitura Municipal de São Bento do Itaguaçu.

Mayor said in TV "we do not negotiate with criminals". We respect. Data is here. Also we found the backup was in the same server as the original. Interesting decision.`,
    { slug: 'prefeitura-sao-bento-do-itaguacu', status: 'publicado', setor: 'Governo municipal', pais: 'BR', site: 'saobentodoitaguacu.exemplo', receita: 'n/d', tamanho: '88 GB', resgate: '4 BTC (recusado)' }),

  // ---------- chat MegaLar ----------
  chat('vz_chat_megalar_1', 'vz_ostra', '2026-11-26T22:45:00', 'megalar',
    'Hello MegaLar team. Good evening. My name is Ostra and I will be your assistant in this difficult moment. Please write here when you are ready. No need to involve police, they are not good in chat.'),
  chat('vz_chat_megalar_2', 'vz_ostra', '2026-11-27T09:00:00', 'megalar',
    'Good morning. We see many people reading the forum, maybe some analysts. Welcome. But only company can negotiate. Please send the access ID from the note when it arrives.'),
  chat('vz_chat_megalar_3', 'vz_ostra', '2026-11-28T09:00:00', 'megalar',
    'Dear MegaLar, time is going. If you write before Sunday, discount 20%. We are reasonable people with unreasonable job.'),
  chat('vz_chat_megalar_4', 'vz_ostra', '2026-11-29T15:00:00', 'megalar',
    'Last friendly message. After Monday 03:00 the price is not friendly. Thank you for your attention. Have nice day.'),

  // ---------- chat Bom Preço (histórico) ----------
  chat('vz_chat_bompreco_1', 'vz_ostra', '2026-08-09T05:00:00', 'farmacia-bom-preco',
    'Hello Bom Preço. Your files are encrypted. We have copy of 312 GB. Ransom is 6 BTC. We wait.'),
  chat('vz_chat_bompreco_2', 'vz_bompreco_ti', '2026-08-16T10:22:00', 'farmacia-bom-preco',
    'Boa tarde. Somos da TI. Precisamos de prova de que vocês conseguem decifrar. E não temos 6 BTC, somos farmácia, não banco.'),
  chat('vz_chat_bompreco_3', 'vz_ostra', '2026-08-16T10:40:00', 'farmacia-bom-preco',
    'Of course. Send 2 files, not database, we decrypt free. About the price, I understand. Pharmacy is important for the community. We can talk.'),
  chat('vz_chat_bompreco_4', 'vz_bompreco_ti', '2026-08-19T16:05:00', 'farmacia-bom-preco',
    'Os 2 arquivos voltaram. A diretoria autorizou 3 BTC, é o teto. E queremos garantia de que a parte 2 não sai.'),
  chat('vz_chat_bompreco_5', 'vz_ostra', '2026-08-19T16:30:00', 'farmacia-bom-preco',
    '3,1 BTC and we have deal. The 0,1 is for our time, I hope you understand. Guarantee is our reputation. Reputation is everything in this business, same as yours.'),
  chat('vz_chat_bompreco_6', 'vz_ostra', '2026-08-22T11:12:00', 'farmacia-bom-preco',
    'Payment received. Thank you. Decryptor link sent. Small advice for free: change all VPN passwords and turn on MFA. Have nice day.'),

  // ---------- chat Rodovia (histórico curto) ----------
  chat('vz_chat_rodovia_1', 'vz_ostra', '2026-07-20T02:30:00', 'rodovia-leve-transportes',
    'Hello Rodovia Leve. We have your data. Ransom 12 BTC. We wait.'),
  chat('vz_chat_rodovia_2', 'vz_rodovia_ti', '2026-07-24T09:00:00', 'rodovia-leve-transportes',
    'Nosso seguro orientou a não pagar. Obrigado pela compreensão.'),
  chat('vz_chat_rodovia_3', 'vz_ostra', '2026-07-24T09:15:00', 'rodovia-leve-transportes',
    'We understand. Please say hello to the insurance for us. Publication in 72 hours.'),
];

// ---------------------------------------------------------------------------
// Colar
// ---------------------------------------------------------------------------
function cl(id: string, data: string, titulo: string, texto: string, extra: Extra, apagadoEm?: string): Post {
  return { id, rede: 'colar', autor: 'cl_anonimo', data: `${data}-03:00`, titulo, texto, extra, ...(apagadoEm ? { apagadoEm } : {}) };
}

const textoLoader = `=== Análise rápida: loader associado ao Maré Baixa ===
TLP:CLEAR (pode espalhar, é para isso mesmo)

Amostra recuperada em host da Farmácia Bom Preço (ago/2026), compartilhada
por parceiro de resposta a incidentes com autorização da vítima.

SHA-256  cfd9c949536fb2720203230dd67480393d7ff587dff789e15d65100861c6f644
Tipo     PE32+ DLL, x86-64, 412 KB
Caminho  C:\\ProgramData\\MSUpdate\\wtsapi64.dll
         (não, a Microsoft não tem nada com isso)
PE timestamp 2026-07-28 02:14 UTC (pode ser forjado, não confie)

[ acesso inicial ]
- Não explora nada sozinho. Chegou depois de sessão de VPN com conta
  válida: T1133 (External Remote Services) + T1078 (Valid Accounts).
  Alguém entrou pela porta da frente com a chave.

[ execução ]
- DLL side-loading: binário legítimo e assinado copiado para a mesma
  pasta carrega a DLL maliciosa (T1574.002).

[ persistência ]
- Tarefa agendada "MicrosoftEdgeUpdateTaskCore" a cada 30 min como
  SYSTEM, fora do caminho do produto (T1053.005).
- Plano B: valor "OneDriveSync" em HKCU\\Software\\Microsoft\\Windows\\
  CurrentVersion\\Run (T1547.001).

[ ofuscação e evasão ]
- Strings cifradas com XOR de chave rotativa e depois Base64 (T1027).
- Seção .text compactada com packer próprio, entropia 7,8 (T1027.002).
- Checagem de VM (nome do adaptador, número de CPUs); dorme 10 min se
  desconfiar de sandbox (T1497.001).
- Tenta parar o serviço do antivírus antes do estágio 2 (T1562.001).

[ C2 ]
- HTTPS para 203.0.113.66:443, URI /api/v2/sync, User-Agent de navegador
  de 2019 (T1071.001). Beacon de 300 s com jitter de 20%.
- Estágio 2 (o cifrador) só desce depois de comando do operador (T1105).

[ estágio 2, visto na Bom Preço, não nesta amostra ]
- Apaga cópias de sombra (T1490) e cifra arquivos (T1486). A nota de
  resgate aponta para o site de vazamento:
  ${ONION_VAZAMENTO}

[ para quem defende ]
- Bloquear e caçar conexões para 203.0.113.66
- Tarefa agendada com nome de atualizador rodando de C:\\ProgramData
- DLL não assinada carregada por binário assinado fora do diretório dele
- VPN legada sem MFA: desliguem. Sério. Hoje.

rule MareBaixa_Loader_Anzol {
  meta:
    sha256 = "cfd9c949536fb2720203230dd67480393d7ff587dff789e15d65100861c6f644"
    tlp = "CLEAR"
  strings:
    $uri = "/api/v2/sync" ascii wide
    $task = "MicrosoftEdgeUpdateTaskCore" wide
    $mtx = "peixe_na_rede" ascii
  condition:
    uint16(0) == 0x5A4D and 2 of them
}

Curiosidade: o mutex decifrado é "peixe_na_rede". Quem assina malware
com bordão quer ser encontrado, só não sabe ainda.

r.k.`;

const postsColar: Post[] = [
  cl('cl_loader', '2026-11-27T08:40:00', 'análise rápida: loader do Maré Baixa (amostra Bom Preço)', textoLoader,
    { slug: 'Rk7vQ2xa', sintaxe: 'texto', tamanho: '3,1 KB', visualizacoes: 412, expira: 'nunca' }),

  cl('cl_combolist', '2026-11-26T19:00:00', 'COMBO BR 2026 FRESH 100K (amostra)',
    `### COMBO BR 2026 100% FRESH ###
### amostra grátis, completa no PV ###

m******a@correio.exemplo:********
j***o.p****a@correio.exemplo:********
a**********4@webmail.exemplo:********
r****o_t@correio.exemplo:********
c*****.m@caixapostal.exemplo:********
(...)

[Colar: conteúdo mascarado após denúncia. Bases de credenciais não são publicadas aqui.]
[nota de um leitor: isso é a base de 2019 requentada, metade das senhas é "123456"]`,
    { slug: 'aZ91mPq0', sintaxe: 'texto', tamanho: '0,4 KB', visualizacoes: 2930, expira: '7 dias' }),

  cl('cl_bolo', '2026-11-26T15:12:00', 'bolo de fubá da vó (NÃO PERCA DE NOVO, MARCELO)',
    `BOLO DE FUBÁ DA VÓ

3 ovos
1 xícara de açúcar
1 xícara de fubá
1 xícara de farinha de trigo
1 xícara de leite
1/2 xícara de óleo
1 colher de sopa de fermento
erva-doce a gosto (a vó fala "a gosto" mas é uma colher de chá)

bate tudo no liquidificador menos o fermento. fermento no final, mexendo com colher.
forno 180 graus, uns 40 min. palito sai limpo, tá pronto.

Marcelo, eu sei que você só vai abrir isso no Natal. Já está aqui. Não me liga.`,
    { slug: 'bL0d3Fub', sintaxe: 'texto', tamanho: '0,6 KB', visualizacoes: 19, expira: 'nunca' }),

  cl('cl_wifi', '2026-11-25T21:40:00', 'wifi',
    `rede: CASA_DO_PAULO_5G
senha: paulo1982abc

rede visitas: CASA_VISITAS
senha: pergunta pro paulo

(colei aqui pq o colar é anônimo e seguro né)`,
    { slug: 'w1F1casa', sintaxe: 'texto', tamanho: '0,1 KB', visualizacoes: 7, expira: 'nunca' }),

  cl('cl_codigo', '2026-11-24T10:30:00', 'renomear fotos pela data (python)',
    `# renomeia fotos pela data do arquivo, pra organizar o backup da família
import os
from datetime import datetime

pasta = "fotos"
for nome in sorted(os.listdir(pasta)):
    caminho = os.path.join(pasta, nome)
    if not nome.lower().endswith((".jpg", ".jpeg", ".png")):
        continue
    data = datetime.fromtimestamp(os.path.getmtime(caminho))
    novo = data.strftime("%Y-%m-%d_%H%M%S") + os.path.splitext(nome)[1]
    os.rename(caminho, os.path.join(pasta, novo))
    print(nome, "->", novo)

# TODO: não sobrescrever quando duas fotos têm o mesmo segundo
# (já perdi 3 fotos da formatura assim)`,
    { slug: 'pY7hon01', sintaxe: 'python', tamanho: '0,6 KB', visualizacoes: 54, expira: 'nunca' }),

  cl('cl_links', '2026-11-23T02:00:00', 'lista de links .onion ATUALIZADA 2026 (confia)',
    `LINKS ATUALIZADOS 2026 (todos testados por mim hoje)

fórum Porão ........ ${ONION_PORAO}
fórum Porão (mirror) poraok3ucrlbqbncnn2dhu6sm7b3jedj2fsulrcbgvnksojzwhsq4xj7.onion
mercado Balcão ..... ${ONION_BALCAO}
paste Colar ........ ${ONION_COLAR}
"Maré Baixa" ....... ${ONION_VAZAMENTO}

-----
comentário de quem colou depois: o "mirror" do Porão troca duas letras do
endereço verdadeiro. é clone de phishing, rouba login e a sua carteira.
confiram o endereço inteiro e a assinatura PGP da administração, criança.`,
    { slug: 'L1nks2026', sintaxe: 'texto', tamanho: '0,7 KB', visualizacoes: 1804, expira: 'nunca' }),

  cl('cl_manifesto', '2026-11-20T23:59:00', 'manifesto do hacker ético incompreendido',
    `eu não sou criminoso. eu sou um pesquisador sem contrato.
eu não invado. eu faço auditoria sem convite.
eu não peço resgate. eu cobro consultoria retroativa.

a sociedade não está pronta para mim.

(se alguém da imprensa quiser me entrevistar, tenho disponibilidade
depois das 14h, antes disso eu durmo)`,
    { slug: 'm4n1f3st', sintaxe: 'texto', tamanho: '0,3 KB', visualizacoes: 611, expira: 'nunca' }),

  cl('cl_log', '2026-11-27T05:10:00', 'erro no deploy, socorro',
    `Traceback (most recent call last):
  File "app/main.py", line 88, in <module>
    iniciar_servidor(config["porta"])
  File "app/servidor.py", line 23, in iniciar_servidor
    sock.bind(("0.0.0.0", porta))
OSError: [Errno 98] Address already in use

alguém sabe? já reiniciei 4 vezes. black friday, o site da loja da minha tia
não sobe e ela está me ligando a cada 6 minutos.

editado: era o servidor antigo que eu esqueci rodando. como sempre.`,
    { slug: 'erRoR500', sintaxe: 'python', tamanho: '0,5 KB', visualizacoes: 33, expira: '1 mês' }),

  cl('cl_compras', '2026-11-27T11:30:00', 'mercado sábado',
    `- pão
- café (o bom, não aquele)
- detergente
- 2 kg de carne pro churrasco
- carvão
- papel higiênico (URGENTE)
- presente da Sofia (não esquecer DE NOVO)`,
    { slug: 'mErCad0s', sintaxe: 'texto', tamanho: '0,1 KB', visualizacoes: 2, expira: '1 dia' }),
];

export const posts: Post[] = [...postsPorao, ...postsMercado, ...postsVazamento, ...postsColar];
