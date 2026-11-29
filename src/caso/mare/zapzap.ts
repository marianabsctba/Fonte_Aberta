// Conteúdo do ZapZap no caso Maré Baixa (ver docs/biblia.md).
// Só existe como conversa exportada do grupo "Infra MegaLar 🛒" (celular do Nelson),
// aberta pelo app Arquivos.
import type { Perfil, Post } from '../../motor/tipos';

const t = (s: string) => `${s.replace(' ', 'T')}:00-03:00`;

export const perfis: Perfil[] = [
  { id: 'zz_nelson', rede: 'zapzap', handle: '5511900001001', nome: 'Nelson Uchôa', pessoa: 'nelson', retrato: 'nelson', bio: 'SOC MegaLar. Só emergência.', extra: { eu: true, telefone: '(11) 9 0000-1001' } },
  { id: 'zz_wellington', rede: 'zapzap', handle: '5511900003121', nome: 'Wellington Infra', pessoa: 'wellington', retrato: 'wellington', bio: 'Deus no comando 🙏', suspeito: true, extra: { telefone: '(11) 9 0000-3121' } },
  { id: 'zz_carla', rede: 'zapzap', handle: '5511900004410', nome: 'Carla Redes', bio: 'firewall não é opinião', extra: { telefone: '(11) 9 0000-4410' } },
  { id: 'zz_jonas', rede: 'zapzap', handle: '5511900005582', nome: 'Jonas Service Desk', bio: 'já tentou desligar e ligar?', extra: { telefone: '(11) 9 0000-5582' } },
  { id: 'zz_jussara', rede: 'zapzap', handle: '5511900006237', nome: 'Jussara Backup', bio: 'backup que não foi testado é só esperança', extra: { telefone: '(11) 9 0000-6237' } },
  { id: 'zz_diego', rede: 'zapzap', handle: '5511900007790', nome: 'Diego Estagiário', bio: 'aprendendo 🚀', extra: { telefone: '(11) 9 0000-7790' } },
];

const z = (id: string, autor: string, data: string, texto: string, extra?: Partial<Post>): Post => ({
  id, rede: 'zapzap', autor, data: t(data), canal: 'infra-megalar', texto, ...extra,
});

export const posts: Post[] = [
  z('zz_001', 'zz_jonas', '2026-10-08 08:12', 'bom dia, impressora do 3º andar de novo com papel atolado. alguém da infra pode olhar? o pessoal do financeiro tá imprimindo boleto na mão já'),
  z('zz_002', 'zz_wellington', '2026-10-08 08:20', 'impressora não é infra, é patrimônio'),
  z('zz_003', 'zz_jonas', '2026-10-08 08:21', 'patrimônio disse que é infra 🙃'),
  z('zz_004', 'zz_carla', '2026-10-08 08:23', 'a impressora é de quem chegar primeiro com a chave de fenda', { extra: { figurinha: 'gato segurando uma chave de fenda, com cara de quem não sabe usar' } }),
  z('zz_005', 'zz_diego', '2026-10-08 09:02', 'resolvi! era um clipe dentro da bandeja 📎', { midia: [{ id: 'IMG-20261008-WA0004.jpg', tipo: 'foto', descricao: 'Mão segurando um clipe de papel amassado na frente de uma impressora laser aberta.' }] }),
  z('zz_006', 'zz_nelson', '2026-10-08 09:05', 'promovam esse estagiário'),
  z('zz_007', 'zz_jussara', '2026-10-09 22:40', 'pessoal, job de backup do ERP falhou de novo. vou deixar rodando manual hoje, amanhã alguém olha a VPN dos backups que tá caindo toda hora'),
  z('zz_008', 'zz_wellington', '2026-10-09 22:52', 'é a vpn-old. o appliance tá agonizando, a gente sabe'),
  z('zz_009', 'zz_nelson', '2026-10-09 22:53', 'por que o backup ainda passa pela velha?'),
  z('zz_010', 'zz_wellington', '2026-10-09 22:58', 'pq a migração do backup ficou pra fase 2. a fase 2 nunca vem'),
  z('zz_011', 'zz_jonas', '2026-10-13 07:45', 'alguém deixou uma marmita no rack do CPD de novo. tá escrito "NÃO MEXER" em cima. no rack. do lado do switch core.'),
  z('zz_012', 'zz_carla', '2026-10-13 07:47', 'se o switch core começar a cheirar a strogonoff eu peço demissão'),
  z('zz_013', 'zz_diego', '2026-10-13 07:50', 'não é minha juro', { extra: { figurinha: 'cachorro de terno levantando a pata direita como quem jura' } }),
  z('zz_014', 'zz_jussara', '2026-10-13 07:52', 'é do Wel. reconheço o pote de sorvete da Priscila'),
  z('zz_015', 'zz_wellington', '2026-10-13 08:10', 'o CPD é o único lugar com ar condicionado decente nessa empresa. a marmita tem direito', { extra: { reacoes: { '😂': 4 } } }),
  z('zz_016', 'zz_nelson', '2026-10-14 10:30', 'auditoria pediu evidência de MFA em todas as contas de acesso remoto. Wel, como tá a svc_vpn_backup?'),
  z('zz_wel_mfa', 'zz_wellington', '2026-10-14 10:41', 'a svc_vpn_backup fica sem MFA mesmo. o appliance velho não suporta, já tentei. quando migrar pra VPN nova a gente resolve. coloca como exceção aceita'),
  z('zz_017', 'zz_carla', '2026-10-14 10:44', 'exceção aceita é o nome chique de "rezar"'),
  z('zz_018', 'zz_nelson', '2026-10-14 10:46', 'vou registrar como risco e mandar pro Otávio assinar. ele adora assinar risco'),
  z('zz_019', 'zz_jussara', '2026-10-17 18:03', 'restauração de teste do banco de vendas: OK em 3h12. pra quem duvidava ✅'),
  z('zz_020', 'zz_nelson', '2026-10-17 18:05', 'isso sim é notícia boa. obrigado Jussara 👏'),
  z('zz_021', 'zz_diego', '2026-10-21 14:30', 'gente, uma dúvida de estagiário: por que a gente tem duas VPNs?'),
  z('zz_022', 'zz_carla', '2026-10-21 14:32', 'porque em TI nada morre, só é esquecido'),
  z('zz_023', 'zz_jonas', '2026-10-24 23:15', 'plantão de sábado: quem fica? eu fiquei os dois últimos'),
  z('zz_024', 'zz_wellington', '2026-10-24 23:20', 'eu fico. não tenho vida mesmo', { extra: { audio: { duracao: '0:47', transcricao: 'pode deixar que eu fico, Jonas. Seis anos aqui, já conheço cada cabo desse CPD. Se der alguma coisa me liga, mas não vai dar, nunca dá. Só não esquece de avisar o pessoal da loja de Campinas que o link deles vai cair às duas pra manutenção.' } } }),
  z('zz_025', 'zz_jonas', '2026-10-24 23:21', 'valeu Wel, te devo uma coxinha'),
  z('zz_026', 'zz_nelson', '2026-10-30 09:00', 'lembrando: segunda dia 02 sai o resultado da vaga de coordenador de infra. boa sorte a quem se inscreveu 🍀'),
  z('zz_027', 'zz_jussara', '2026-10-30 09:04', 'torcendo por você Wel 🙏'),
  z('zz_028', 'zz_wellington', '2026-10-30 09:30', 'obrigado. se não for agora não sei quando vai ser'),
  z('zz_029', 'zz_nelson', '2026-11-02 17:40', 'pessoal, a vaga de coordenação ficou com o Rogério, que vem da filial do Rio. vamos dar as boas-vindas quando ele chegar'),
  z('zz_030', 'zz_wellington', '2026-11-02 17:58', '', { extra: { apagada: true } }),
  z('zz_031', 'zz_wellington', '2026-11-02 18:01', 'parabéns ao novo coordenador 👏'),
  z('zz_032', 'zz_carla', '2026-11-02 18:03', 'Wel, depois a gente toma uma. sério'),
  z('zz_033', 'zz_diego', '2026-11-03 08:15', 'quem é o Rogério?'),
  z('zz_034', 'zz_jonas', '2026-11-03 08:16', 'um cara que nunca viu o nosso CPD'),
  z('zz_nelson_vpnold', 'zz_nelson', '2026-11-05 11:20', 'Wel, a vpn-old já foi desligada? o ticket de descomissionamento tá aberto desde agosto e a auditoria voltou a perguntar'),
  z('zz_wel_semana_que_vem', 'zz_wellington', '2026-11-05 11:52', 'semana que vem', { respondeA: 'zz_nelson_vpnold' }),
  z('zz_035', 'zz_carla', '2026-11-05 11:53', 'o "semana que vem" mais longo da história da TI', { extra: { figurinha: 'calendário pegando fogo com a palavra SEMANA QUE VEM' } }),
  z('zz_036', 'zz_jonas', '2026-11-10 07:58', 'impressora do 3º andar. de novo. agora é "erro 59.F0" e um barulho de galinha'),
  z('zz_037', 'zz_diego', '2026-11-10 08:03', 'vou lá com o clipe da sorte 📎'),
  z('zz_038', 'zz_jussara', '2026-11-12 22:30', 'alguém mexeu na conta de serviço do backup? vi login dela hoje de madrugada num horário que não tem job'),
  z('zz_039', 'zz_wellington', '2026-11-12 22:41', 'fui eu testando a migração. pode ignorar'),
  z('zz_040', 'zz_jussara', '2026-11-12 22:42', 'ok 👍'),
  z('zz_041', 'zz_nelson', '2026-11-13 09:10', 'Otávio pediu pra todo mundo ler o post dele no ConectaIn sobre ataque ao varejo na Cyber Monday. Leiam e curtam, segundo ele "é estratégico"'),
  z('zz_042', 'zz_carla', '2026-11-13 09:12', 'curtir post do chefe agora é controle de segurança?', { extra: { reacoes: { '😂': 3 } } }),
  z('zz_043', 'zz_jonas', '2026-11-18 08:30', 'o Wel chegou de moto zero hoje 👀 tá rico?'),
  z('zz_044', 'zz_wellington', '2026-11-18 08:44', 'consórcio contemplado 🙏 Deus é fiel'),
  z('zz_045', 'zz_jussara', '2026-11-18 08:45', 'parabéns!! que linda'),
  z('zz_046', 'zz_diego', '2026-11-18 08:46', 'me dá carona 🏍️'),
  z('zz_047', 'zz_jonas', '2026-11-19 07:40', 'a marmita voltou pro rack. agora com um bilhete: "é da moto nova, respeita"'),
  z('zz_048', 'zz_carla', '2026-11-19 07:41', '', { extra: { figurinha: 'homem de capacete de moto comendo de uma marmita de alumínio' } }),
  z('zz_049', 'zz_nelson', '2026-11-24 16:00', 'semana da Black Friday: congelamento de mudanças a partir de quinta. ninguém mexe em nada de produção sem falar comigo'),
  z('zz_050', 'zz_wellington', '2026-11-24 16:20', 'vou tirar sexta e segunda de folga, já tá aprovado no sistema'),
  z('zz_051', 'zz_nelson', '2026-11-24 16:21', 'logo na Black Friday, Wel?'),
  z('zz_052', 'zz_wellington', '2026-11-24 16:25', 'banco de horas. seis anos segurando essa casa, mereço um fim de semana'),
  z('zz_053', 'zz_jonas', '2026-11-26 23:58', 'alguém viu um negócio no Piu falando que vão hackear a MegaLar? tá rodando no grupo da família', { extra: { audio: { duracao: '0:21', transcricao: 'gente, minha tia mandou print no grupo da família dizendo que um tal de Kraken vai derrubar a MegaLar segunda-feira. É verdade isso? Nelson, você tá sabendo?' } } }),
  z('zz_054', 'zz_nelson', '2026-11-27 00:30', 'tô sabendo. ninguém comenta nada fora daqui. vou acionar a consultoria'),
];

/** Conversa exportada que o app Arquivos mostra. */
export const conversaInfra = {
  id: 'arq_zap_infra',
  titulo: 'Infra MegaLar 🛒',
  posts: [...posts].sort((a, b) => Date.parse(a.data) - Date.parse(b.data)).map((p) => p.id),
};
