// Conteúdo da Discórdia no caso Maré Baixa (ver docs/biblia.md).
// Servidor "Peixe Boi Cheats" (peixeboi), aberto pelo convite de 2021 ainda válido.
import type { Perfil, Post } from '../../motor/tipos';

const t = (s: string) => `${s.replace(' ', 'T')}:00-03:00`;

export const perfis: Perfil[] = [
  {
    id: 'dc_srv_peixeboi',
    rede: 'discordia',
    handle: 'peixeboi',
    nome: 'Peixe Boi Cheats',
    bio: 'Cheats indetectáveis desde 2021. Indetectável é força de expressão.',
    criadoEm: t('2021-02-20 19:02'),
    extra: {
      tipo: 'servidor',
      convite: 'peixeboi',
      sigla: 'PBC',
      cor: '#1f7a6b',
      cargos: [
        { nome: 'dev', cor: '#e67e22' },
        { nome: 'moderação', cor: '#3498db' },
        { nome: 'vendas', cor: '#2ecc71' },
        { nome: 'suporte', cor: '#9b59b6' },
        { nome: 'cliente vip', cor: '#f1c40f' },
        { nome: 'cliente', cor: '#95a5a6' },
        { nome: 'bot', cor: '#7289da' },
      ],
      categorias: [
        { nome: 'informações', canais: [
          { id: 'regras', topico: 'Leia antes de pedir reembolso. Não tem reembolso.' },
          { id: 'anuncios', topico: 'Novidades, atualizações e desculpas pelo ban.' },
        ] },
        { nome: 'comunidade', canais: [
          { id: 'geral', topico: 'Papo livre. Sem política, sem futebol, sem print de nota fiscal.' },
          { id: 'memes', topico: 'Qualidade duvidosa garantida.' },
        ] },
        { nome: 'loja', canais: [
          { id: 'vendas', topico: 'Planos, preços e o bot de pagamento.' },
          { id: 'suporte', topico: 'Descreva o problema. "Não funciona" não é descrição.' },
        ] },
        { nome: 'bastidor', canais: [
          { id: 'dev', topico: 'Só dev e moderação. Se você é cliente e está lendo isso, o cargo vazou.' },
        ] },
      ],
    },
  },
  {
    id: 'dc_tlemes',
    rede: 'discordia',
    handle: 'tlemes',
    nome: 'Thi 🐙',
    pessoa: 'thiago',
    retrato: 'thiago',
    suspeito: true,
    criadoEm: t('2019-05-11 02:14'),
    bio: 'faço uns scripts aí. maré baixa, peixe na rede 🐙',
    extra: { servidor: 'peixeboi', cargos: ['dev'], dono: true, membroDesde: t('2021-02-20 19:02'), status: 'online', atividade: 'Programando em Python' },
  },
  {
    id: 'dc_peixebot',
    rede: 'discordia',
    handle: 'PeixeBot',
    nome: 'PeixeBot',
    criadoEm: t('2021-02-20 19:30'),
    bio: 'Bot oficial. Não respondo DM, não aceito Pix fora do canal, não tenho sentimentos.',
    extra: { servidor: 'peixeboi', cargos: ['bot'], bot: true, membroDesde: t('2021-02-20 19:31'), status: 'online' },
  },
  {
    id: 'dc_lulu',
    rede: 'discordia',
    handle: 'lulu_mod',
    nome: 'Lulu',
    criadoEm: t('2020-07-03 15:40'),
    bio: 'moderação voluntária. voluntária. ninguém me paga. ninguém.',
    extra: { servidor: 'peixeboi', cargos: ['moderação'], membroDesde: t('2021-02-22 20:11'), status: 'ausente' },
  },
  {
    id: 'dc_dudu',
    rede: 'discordia',
    handle: 'dudu_vendas',
    nome: 'Dudu | Vendas',
    criadoEm: t('2020-11-18 10:05'),
    bio: 'chama no canal de vendas, não no privado. sério.',
    extra: { servidor: 'peixeboi', cargos: ['vendas'], membroDesde: t('2021-03-01 13:20'), status: 'offline' },
  },
  {
    id: 'dc_mila',
    rede: 'discordia',
    handle: 'mila.suporte',
    nome: 'Mila',
    criadoEm: t('2021-01-09 18:44'),
    bio: 'já reiniciou o PC?',
    extra: { servidor: 'peixeboi', cargos: ['suporte'], membroDesde: t('2021-03-05 21:02'), status: 'online' },
  },
  {
    id: 'dc_zeca',
    rede: 'discordia',
    handle: 'zeca_aimbot',
    nome: 'Zeca',
    criadoEm: t('2018-09-27 23:10'),
    bio: 'top 1 em ser banido',
    extra: { servidor: 'peixeboi', cargos: ['cliente vip'], membroDesde: t('2021-03-15 00:40'), status: 'online', atividade: 'Jogando Tiroteio Tático' },
  },
  {
    id: 'dc_gabi',
    rede: 'discordia',
    handle: 'gabi.exe',
    nome: 'gabi.exe',
    criadoEm: t('2022-04-02 14:12'),
    bio: 'parou de responder',
    extra: { servidor: 'peixeboi', cargos: ['cliente'], membroDesde: t('2022-04-02 14:30'), status: 'offline' },
  },
  {
    id: 'dc_noob',
    rede: 'discordia',
    handle: 'xXnoob_slayerXx',
    nome: 'xXnoob_slayerXx',
    criadoEm: t('2023-01-15 17:55'),
    bio: 'tenho 13 anos e já fui banido de 4 jogos',
    extra: { servidor: 'peixeboi', cargos: ['cliente'], membroDesde: t('2023-01-15 18:01'), status: 'online' },
  },
  {
    id: 'dc_pastel',
    rede: 'discordia',
    handle: 'pastel_de_flango',
    nome: 'pastel de flango',
    criadoEm: t('2021-06-30 12:00'),
    bio: 'feira de domingo, cheat de segunda',
    extra: { servidor: 'peixeboi', cargos: ['cliente'], membroDesde: t('2021-07-01 09:15'), status: 'ausente' },
  },
  {
    id: 'dc_renan',
    rede: 'discordia',
    handle: 'renanzin_007',
    nome: 'Renanzin',
    criadoEm: t('2022-10-10 20:20'),
    bio: 'agente secreto do próprio quarto',
    extra: { servidor: 'peixeboi', cargos: ['cliente vip'], membroDesde: t('2022-10-10 20:25'), status: 'offline' },
  },
];

const p = (id: string, autor: string, data: string, canal: string, texto: string, extra?: Partial<Post>): Post => ({
  id,
  rede: 'discordia',
  autor,
  data: t(data),
  canal: `peixeboi/${canal}`,
  texto,
  ...extra,
});

export const posts: Post[] = [
  // ---------- regras e anúncios ----------
  p('dc_regras_1', 'dc_peixebot', '2021-02-20 19:40', 'regras',
    '📜 REGRAS DO PEIXE BOI\n1. Sem reembolso.\n2. Sem pedir reembolso.\n3. Sem chorar pelo reembolso no #geral.\n4. Ban em jogo é risco seu. Cheat é contra os termos de uso de todo jogo, você sabe disso.\n5. Pagamento só pelo bot do #vendas.', { fixado: true }),
  p('dc_anuncio_2021', 'dc_tlemes', '2021-03-14 21:50', 'anuncios',
    '@everyone servidor aberto oficialmente 🐙 divulguei lá no fórum também. maré baixa, peixe na rede. convite fixo: discordia.exemplo/convite/peixeboi',
    { extra: { reacoes: { '🐙': 14, '🔥': 9 } } }),
  p('dc_anuncio_2022', 'dc_tlemes', '2022-08-03 22:10', 'anuncios',
    '@everyone atualização do loader do Tiroteio Tático. se der tela azul é pq vc tem antivírus que presta, desativa por sua conta e risco (não desativa, sério, só não usa o cheat)',
    { extra: { reacoes: { '😂': 21, '💀': 6 } } }),
  p('dc_anuncio_2024', 'dc_tlemes', '2024-05-19 20:00', 'anuncios',
    '@everyone o Battle Royale Pindorama mudou o anticheat de novo. cheat dele tá pausado por tempo indeterminado. tô focando em outros projetos, o server fica aberto pq a galera é legal kkkkj',
    { extra: { reacoes: { '😭': 17, '🫡': 8 } } }),
  p('dc_anuncio_2025', 'dc_lulu', '2025-03-14 12:00', 'anuncios',
    '@everyone 4 anos de Peixe Boi 🎂 o Thi sumiu mas manda abraço. o bot ainda funciona. eu ainda não sou paga.',
    { extra: { reacoes: { '🎂': 12, '🐙': 5 } } }),

  // ---------- geral ----------
  p('dc_geral_01', 'dc_zeca', '2021-03-15 00:44', 'geral', 'cheguei pelo fórum. é aqui que vende o aim do Tiroteio?'),
  p('dc_geral_02', 'dc_tlemes', '2021-03-15 00:51', 'geral', 'é aqui sim, passa no #vendas. e não fala "aim" alto, fala "assistência de mira" que fica mais profissional kkkkj'),
  p('dc_geral_03', 'dc_pastel', '2021-07-01 09:20', 'geral', 'bom dia grupo, alguém sabe se o cheat funciona no notebook da minha tia'),
  p('dc_geral_04', 'dc_mila', '2021-07-01 09:31', 'geral', 'funciona até não funcionar, que é o lema da casa'),
  p('dc_geral_05', 'dc_noob', '2023-01-15 18:05', 'geral', 'oi gente eu tenho 13 anos posso comprar com o cartão da minha mãe'),
  p('dc_geral_06', 'dc_lulu', '2023-01-15 18:07', 'geral', 'não. e chama sua mãe pra ler as regras.', { extra: { reacoes: { '👏': 11 } } }),
  p('dc_geral_07', 'dc_renan', '2024-11-29 23:15', 'geral', 'black friday tem desconto? 👀'),
  p('dc_geral_08', 'dc_dudu', '2024-11-29 23:40', 'geral', 'tem: 0% em tudo. igual loja de shopping.'),
  p('dc_geral_09', 'dc_zeca', '2025-10-02 01:10', 'geral', 'cadê o @tlemes? sumiu faz meses'),
  p('dc_geral_10', 'dc_tlemes', '2025-10-02 02:33', 'geral', 'to vivo slk. trabalhando em uns freela de automação, scraping, essas coisas. dinheiro de verdade, sem ban kkkkj'),
  p('dc_geral_11', 'dc_gabi', '2026-06-12 20:00', 'geral', 'alguém joga FutManager? to precisando de time pra liga'),
  p('dc_geral_12', 'dc_pastel', '2026-06-12 20:14', 'geral', 'eu jogo mas só no modo carreira chorando'),
  p('dc_geral_13', 'dc_renan', '2026-11-21 19:02', 'geral', 'quem aí vai comprar coisa na black? to de olho numa cadeira gamer que é só um banco de escritório pintado de vermelho'),
  p('dc_geral_14', 'dc_tlemes', '2026-11-21 19:40', 'geral', 'eu vou passar a black friday ocupado. semana que vem é trabalho grande kkkkj'),
  p('dc_geral_15', 'dc_zeca', '2026-11-21 19:41', 'geral', 'freela de novo? pq msm vc não arruma emprego normal'),
  p('dc_geral_16', 'dc_tlemes', '2026-11-21 19:43', 'geral', 'pq msm eu ia querer chefe? 🐙', { respondeA: 'dc_geral_15', extra: { reacoes: { '😂': 4 } } }),
  // durante o jogo
  p('dc_geral_17', 'dc_renan', '2026-11-27 10:12', 'geral', 'vcs viram? um tal de Kraken vai derrubar a MegaLar segunda. tá no Piu todo. @tlemes não é vc né, o polvo do avatar tá meio suspeito kkkk'),
  p('dc_geral_18', 'dc_tlemes', '2026-11-27 10:58', 'geral', 'slk renan, tem mil kraken na internet. diz que é um streamer de Fortaleza, tá todo mundo falando dele', { respondeA: 'dc_geral_17' }),
  p('dc_geral_19', 'dc_lulu', '2026-11-27 11:05', 'geral', 'lembrete: falar de crime no servidor = ban. falar de crime dos outros também. vão jogar alguma coisa.'),
  p('dc_geral_20', 'dc_tlemes', '2026-11-27 04:07', 'geral', 'alguém acordado? noite longa aqui ☕🌊', { apagadoEm: t('2026-11-27 12:00') }),
  p('dc_geral_21', 'dc_zeca', '2026-11-28 15:30', 'geral', 'o tal streamer postou vídeo chorando. coitado, o cara nem sabe usar Excel'),
  p('dc_geral_22', 'dc_tlemes', '2026-11-28 15:44', 'geral', 'internet é assim, alguém tem que ser o peixe 🎣'),

  // ---------- memes ----------
  p('dc_memes_01', 'dc_zeca', '2021-04-10 22:00', 'memes', 'eu: compro cheat\no anticheat: 👁️👄👁️', { extra: { reacoes: { '💀': 7 } } }),
  p('dc_memes_02', 'dc_pastel', '2022-02-14 14:00', 'memes', 'dia dos namorados e meu único relacionamento sério é com o botão de reiniciar', {
    midia: [{ id: 'meme_reiniciar_20220214.jpg', tipo: 'foto', descricao: 'Meme: um homem abraçando um gabinete de computador com a legenda "ele nunca me deixa na mão (mentira)".' }],
    extra: { reacoes: { '😂': 9 } },
  }),
  p('dc_memes_03', 'dc_noob', '2023-03-02 17:30', 'memes', 'quando o suporte pergunta se eu reiniciei o pc', {
    midia: [{ id: 'meme_suporte_20230302.jpg', tipo: 'foto', descricao: 'Meme: um gato encarando a câmera com olhos arregalados e a legenda "claro que reiniciei (não reiniciei)".' }],
  }),
  p('dc_memes_04', 'dc_tlemes', '2023-09-08 01:12', 'memes', 'dev às 3 da manhã: "só mais um commit" 🐙☕', { extra: { reacoes: { '🫠': 10, '☕': 6 } } }),
  p('dc_memes_05', 'dc_gabi', '2025-12-01 10:00', 'memes', 'a black friday já passou e meu cartão ainda não se recuperou'),
  p('dc_memes_06', 'dc_renan', '2026-11-27 13:00', 'memes', 'MegaLar fazendo propaganda da Cyber Monday enquanto o Piu inteiro diz que ela vai ser hackeada', {
    midia: [{ id: 'meme_cachorro_cafe_20261127.jpg', tipo: 'foto', descricao: 'Meme: cachorro de chapéu tomando café numa sala em chamas, com o logo inventado de uma loja de construção colado na caneca.' }],
    extra: { reacoes: { '🔥': 12, '😂': 8 } },
  }),

  // ---------- vendas ----------
  p('dc_vendas_01', 'dc_peixebot', '2021-03-01 13:00', 'vendas', 'Tabela de planos atualizada. Pagamento pelo bot, sem negociação no privado.', {
    fixado: true,
    extra: { embed: { titulo: '🐟 Planos Peixe Boi', descricao: 'Semanal: R$ 19,90\nMensal: R$ 49,90\nVitalício: até o próximo ban\n\nAo comprar você concorda com as regras. Sim, inclusive a 1.', cor: '#2ecc71', rodape: 'PeixeBot • pagamentos' } },
  }),
  p('dc_vendas_02', 'dc_zeca', '2021-03-15 01:02', 'vendas', 'quero o mensal'),
  p('dc_vendas_03', 'dc_dudu', '2021-03-15 01:10', 'vendas', 'manda !comprar mensal que o bot gera a cobrança'),
  p('dc_vendas_04', 'dc_peixebot', '2021-03-15 01:11', 'vendas', 'Cobrança gerada para @zeca_aimbot. Validade: 30 minutos.', {
    extra: { embed: { titulo: 'Cobrança #00412', descricao: 'Plano: Mensal\nValor: R$ 49,90\nStatus: aguardando pagamento', cor: '#f1c40f', rodape: 'PeixeBot • pagamentos' } },
  }),
  p('dc_vendas_05', 'dc_renan', '2022-10-10 20:30', 'vendas', 'aceita figurinha de álbum da copa como pagamento?'),
  p('dc_vendas_06', 'dc_dudu', '2022-10-10 20:41', 'vendas', 'aceita, se for a figurinha dourada. brincadeira. não aceita.'),
  p('dc_vendas_07', 'dc_dudu', '2024-05-19 20:30', 'vendas', 'vendas do Pindorama suspensas, quem comprou vitalício entra em contato no #suporte que a gente vê um crédito'),

  // ---------- suporte ----------
  p('dc_suporte_01', 'dc_pastel', '2021-07-02 21:00', 'suporte', 'não funciona'),
  p('dc_suporte_02', 'dc_mila', '2021-07-02 21:03', 'suporte', '"não funciona" não é descrição. o que aparece na tela?', { respondeA: 'dc_suporte_01' }),
  p('dc_suporte_03', 'dc_pastel', '2021-07-02 21:15', 'suporte', 'nada. o pc tá desligado. ah', { extra: { reacoes: { '💀': 13 } } }),
  p('dc_suporte_04', 'dc_noob', '2023-02-10 16:00', 'suporte', 'meu antivírus apagou o loader e disse que é trojan. é trojan?'),
  p('dc_suporte_05', 'dc_mila', '2023-02-10 16:12', 'suporte', 'é um executável injetando código em outro processo, o antivírus acha suspeito com razão. se você não confia, não roda. dica de graça: nunca rode coisa que pede pra desligar o antivírus.', { respondeA: 'dc_suporte_04' }),
  p('dc_suporte_06', 'dc_gabi', '2025-07-21 11:30', 'suporte', 'o bot não gera cobrança'),
  p('dc_suporte_07', 'dc_tlemes', '2025-07-21 23:58', 'suporte', 'arrumei, o certificado do bot venceu. pq msm ninguém me avisa dessas coisas kkkkj'),

  // ---------- dev (só cargo dev e moderação) ----------
  p('dc_dev_01', 'dc_tlemes', '2022-08-01 23:30', 'dev', 'loader novo subindo hoje. lulu, se o povo reclamar de tela azul manda ler o anúncio.'),
  p('dc_dev_02', 'dc_lulu', '2022-08-01 23:41', 'dev', 'eu sempre mando. eles nunca leem.'),
  p('dc_dev_03', 'dc_tlemes', '2025-03-02 00:15', 'dev', 'tô largando cheat. o futuro é dado. raspa tudo, organiza, vende o relatório. o pessoal paga bem por informação kkkkj'),
  p('dc_dev_04', 'dc_lulu', '2025-03-02 00:20', 'dev', 'vende relatório de quê, de previsão do tempo?'),
  p('dc_dev_05', 'dc_tlemes', '2025-03-02 00:22', 'dev', 'de maré 🌊', { respondeA: 'dc_dev_04' }),
  p('dc_tlemes_print', 'dc_tlemes', '2026-11-08 23:14', 'dev', 'alguém sabe pq msm esse timeout? já aumentei e nada kkkkj', {
    midia: [{
      id: 'Captura_de_tela_2026-11-08_231402.png',
      tipo: 'print',
      printEstilo: 'terminal',
      descricao: 'Terminal: erro de timeout no arrasto.py',
      printTexto:
        'tbastos@arrasto:~/rede_de_arrasto$ python3 arrasto.py --lista alvos.txt --threads 40\n' +
        '[arrasto] carregando 1200 alvos...\n' +
        '[arrasto] 317/1200 ok\n' +
        'Traceback (most recent call last):\n' +
        '  File "/home/tbastos/rede_de_arrasto/arrasto.py", line 88, in <module>\n' +
        '    rede.puxar(timeout=cfg.timeout)\n' +
        '  File "/home/tbastos/rede_de_arrasto/rede.py", line 41, in puxar\n' +
        '    raise TimeoutError("o peixe fugiu")\n' +
        'TimeoutError: o peixe fugiu\n' +
        'tbastos@arrasto:~/rede_de_arrasto$ ',
      exif: { Software: 'Spectacle 23.08', 'Data da captura': '2026:11:08 23:14:02', Dimensões: '1920 x 1080' },
    }],
    extra: { reacoes: { '🤔': 2 } },
  }),
  p('dc_dev_06', 'dc_lulu', '2026-11-08 23:20', 'dev', 'aumenta o timeout ué', { respondeA: 'dc_tlemes_print' }),
  p('dc_dev_07', 'dc_tlemes', '2026-11-08 23:21', 'dev', 'pq msm vc acha que eu tô perguntando 🙃 já tá em 30s', { respondeA: 'dc_dev_06' }),
  p('dc_dev_08', 'dc_lulu', '2026-11-08 23:25', 'dev', 'então o problema não é o timeout, é o que você tá tentando puxar. 40 threads em 1200 alvos? isso é scraping ou é mutirão?'),
  p('dc_dev_09', 'dc_tlemes', '2026-11-09 01:20', 'dev', 'resolvi. era retry sem backoff. já subi o fix. maré baixa, peixe na rede 🐙', { extra: { reacoes: { '🐙': 3 } } }),
];
