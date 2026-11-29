// Conteúdo do Telegrama no caso Maré Baixa (ver docs/biblia.md).
// Canais públicos: balcaoacessos (0xBalcão) e marebaixa_oficial (o grupo).
import type { Perfil, Post } from '../../motor/tipos';

const t = (s: string) => `${s.replace(' ', 'T')}:00-03:00`;

export const perfis: Perfil[] = [
  {
    id: 'tg_balcaoacessos',
    rede: 'telegrama',
    handle: 'balcaoacessos',
    nome: 'Balcão | Acessos',
    bio: 'Vitrine do 0xBalcão. Negociação só no mercado, com garantia. Não respondo DM. Não negocio com jornalista. Não negocio com polícia (eu sei que você está lendo, oi).',
    criadoEm: t('2024-06-02 03:10'),
    seguidores: 2318,
    suspeito: true,
    capa: '#3a2f1f',
  },
  {
    id: 'tg_marebaixa_oficial',
    rede: 'telegrama',
    handle: 'marebaixa_oficial',
    nome: 'Maré Baixa 🌊',
    bio: 'Canal oficial. Comunicados, vítimas, imprensa. Site de imprensa: marebaixa-imprensa.exemplo',
    criadoEm: t('2025-11-30 23:00'),
    seguidores: 5870,
    suspeito: true,
    capa: '#0f2f4a',
  },
];

const b = (id: string, data: string, texto: string, extra?: Partial<Post>): Post => ({
  id, rede: 'telegrama', autor: 'tg_balcaoacessos', canal: 'balcaoacessos', data: t(data), texto, ...extra,
});
const m = (id: string, data: string, texto: string, extra?: Partial<Post>): Post => ({
  id, rede: 'telegrama', autor: 'tg_marebaixa_oficial', canal: 'marebaixa_oficial', data: t(data), texto, ...extra,
});

export const posts: Post[] = [
  // ---------- balcaoacessos ----------
  b('tg_balcao_regras', '2024-06-02 03:15', '📌 Como funciona\n1. Aqui é só vitrine.\n2. Negociação e pagamento no mercado, com garantia (escrow). Fora disso é golpe e eu não tenho pena.\n3. Não vendo pra quem mexe com hospital. Não por bondade: dá polícia demais.\n4. Reclamação: no mercado, com print.', { fixado: true, visualizacoes: 4100 }),
  b('tg_balcao_01', '2025-09-03 02:40', 'Disponível: acesso RDP, prefeitura do interior, 340 estações, admin de domínio. Prefeitura paga? Normalmente não. Mas vaza bonito.', { visualizacoes: 1890 }),
  b('tg_balcao_02', '2025-09-11 01:12', 'Prefeitura VENDIDA. Obrigado pela preferência.', { visualizacoes: 1702 }),
  b('tg_balcao_03', '2025-12-15 22:00', 'Recesso de fim de ano: sexta a gente não trabalha. Brincadeira, sexta é quando o TI da vítima viaja.', { visualizacoes: 2210 }),
  b('tg_balcao_04', '2026-02-20 03:33', 'Disponível: VPN de transportadora, região Sul, 60 filiais, usuário de domínio comum. Preço camarada.', { visualizacoes: 1980 }),
  b('tg_balcao_05', '2026-03-02 01:05', 'Transportadora VENDIDA.', { visualizacoes: 1750 }),
  b('tg_balcao_06', '2026-06-18 04:20', 'Aviso: tem gente usando meu nome em grupo de golpe. 0xBalcão é um só e não manda Pix pra ninguém. Se pediram Pix, você foi o produto.', { visualizacoes: 2690 }),
  b('tg_balcao_07', '2026-08-23 12:00', 'Parabéns aos clientes pela farmácia. Acesso bom vende acesso. 🍻', {
    visualizacoes: 3120,
    extra: { encaminhadoDe: 'Maré Baixa 🌊', encaminhadoTexto: 'Farmácia Bom Preço pagou. Obrigado pela colaboração. Os dados dos clientes foram apagados (de verdade, a gente tem palavra).' },
  }),
  b('tg_balcao_08', '2026-10-27 02:50', 'Procurando: gente de dentro. Infra, service desk, quem tiver conta de VPN e um chefe que não reconhece seu trabalho. Pago em BTC, discrição total. Chama no mercado.', { visualizacoes: 3410 }),
  b('tg_balcao_varejo', '2026-11-12 03:12', '🔥 Disponível: varejo BR grande, 1.200 lojas, faturamento de bilhões. Acesso por VPN SSL, conta de serviço sem MFA, persistente. Anúncio completo no mercado, pagamento com garantia. Quem chegar primeiro leva. Black Friday tá aí 😏', { visualizacoes: 4870, compartilhamentos: 38 }),
  b('tg_balcao_vendido', '2026-11-16 19:05', 'VENDIDO varejo BR pro pessoal da maré 🌊\nNegócio rápido, cliente educado, pagamento na hora. É assim que se faz.', { visualizacoes: 5230, compartilhamentos: 61 }),
  b('tg_balcao_09', '2026-11-20 03:00', 'Estoque baixo esta semana. Quem tem acesso pra vender sabe onde me achar.', { visualizacoes: 2040 }),
  // durante o jogo
  b('tg_balcao_10', '2026-11-27 15:30', 'Pra imprensa que está me marcando: eu vendo acesso, não sequestro dado. Sou o corretor, não o assaltante. (Sim, juridicamente isso não me ajuda. Eu sei.)', { visualizacoes: 6120 }),

  // ---------- marebaixa_oficial ----------
  m('tg_mare_01', '2025-11-30 23:05', '🌊 Maré Baixa chegou.\nNós não somos hacktivistas, não somos patriotas, não somos seus amigos. Somos negócio.\n\n🌊 Мы пришёл. Мы бизнес, не друг.', { visualizacoes: 3200 }),
  m('tg_mare_02', '2026-01-18 21:00', 'Regras do programa: não trabalhamos com hospital, escola e ONG. Prefeitura depende do humor.\n\nНе трогать больница. Только бизнес.', { visualizacoes: 2850 }),
  m('tg_mare_03', '2026-03-05 02:10', 'Nova vítima: transportadora do Sul. 410 GB. Prazo: 7 dias. Página no site de sempre.\n\nНовый жертва. 410 ГБ. Семь день.', { visualizacoes: 4010 }),
  m('tg_mare_04', '2026-04-22 20:00', 'Procuramos parceiros: pentesters com experiência em Active Directory, divisão justa, pagamento em BTC. Polícia, nem tente: a gente também lê currículo.', { visualizacoes: 3650 }),
  m('tg_mare_05', '2026-08-15 01:40', 'Nova vítima: Farmácia Bom Preço. Dados de clientes, receitas, notas. Contagem regressiva no site.', { visualizacoes: 5120 }),
  m('tg_mare_06', '2026-08-22 18:30', 'Farmácia Bom Preço pagou. Obrigado pela colaboração. Os dados dos clientes foram apagados (de verdade, a gente tem palavra).', { visualizacoes: 5340 }),
  m('tg_mare_07', '2026-09-30 22:15', 'Hello journalists. We are open for interview. Please be polite, we are polite also. Questions to press site, we answer when the moon is good. Ostra 🦪', { visualizacoes: 2980 }),
  m('tg_mare_08', '2026-11-20 23:50', 'Site de imprensa no ar: marebaixa-imprensa.exemplo\nComunicados oficiais, sem intermediário, sem distorção. Jornalista sério é bem-vindo. Fernando Hype não.', { visualizacoes: 4470 }),
  m('tg_mare_09', '2026-11-26 22:55', '🌊 MegaLar\n1.200 lojas. Segunda-feira, 03:00. Relógio correndo no site.\nMaré baixa, peixe na rede.\n\nМегаЛар, часы идти. Понедельник.', { visualizacoes: 9800, compartilhamentos: 412 }),
  m('tg_mare_10', '2026-11-26 23:30', 'Salve pro pessoal de Fortaleza 🌵 vocês sabem quem vocês são.', {
    visualizacoes: 8700,
    extra: { encaminhadoDe: 'Kraken (Porão)', encaminhadoTexto: 'salve pro pessoal de Fortaleza 🌵 (o resto do anúncio tá no fórum, quem é de lá sabe onde)' },
  }),
  // durante o jogo
  m('tg_mare_11', '2026-11-27 09:00', 'Bom dia, MegaLar. Vimos o comunicado "estamos monitorando". Nós também estamos monitorando vocês. 🌊', { visualizacoes: 11200 }),
  m('tg_mare_12', '2026-11-27 18:00', 'Dear MegaLar, we have chat open on our site. Is better to talk before monday, after monday price is not friendly. Ostra 🦪', { visualizacoes: 10400 }),
  m('tg_mare_13', '2026-11-28 03:10', 'A internet já achou o culpado. Ótimo trabalho de investigação, Piu. 👏👏👏', { visualizacoes: 13900, compartilhamentos: 870 }),
  m('tg_mare_14', '2026-11-28 20:00', 'Cyber Monday: 50% de desconto no resgate pra quem negociar até domingo. É brincadeira. Ou não.\n\nСкидка. Шутка. Или нет.', { visualizacoes: 12100 }),
  m('tg_mare_15', '2026-11-29 12:00', 'Faltam poucas horas. A maré não espera ninguém. 🌊', { visualizacoes: 14800 }),
];
