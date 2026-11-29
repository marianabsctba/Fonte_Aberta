// Conteúdo do TikTaque no caso Maré Baixa (ver docs/biblia.md)
// Lives: posts com extra.live = true, extra.inicio, extra.fim, extra.pico e extra.chat (replay salvo).
import type { Midia, Perfil, Post } from '../../motor/tipos';

const R = 'tiktaque' as const;

function perf(p: Omit<Perfil, 'rede'>): Perfil {
  return { rede: R, ...p };
}

function video(id: string, autor: string, data: string, texto: string, cena: Midia, extra: Partial<Post> = {}): Post {
  return { id, rede: R, autor, data, texto, midia: [cena], ...extra };
}

function com(id: string, autor: string, respondeA: string, data: string, texto: string, curtidas = 0): Post {
  return { id, rede: R, autor, respondeA, data, texto, curtidas };
}

function cena(id: string, descricao: string, extra: Partial<Midia> = {}): Midia {
  return { id, tipo: 'video', descricao, ...extra };
}

export const perfis: Perfil[] = [
  perf({
    id: 'tt_kraken_ce',
    handle: 'kraken_ce',
    nome: 'Chico 🦑 Kraken_CE',
    pessoa: 'chico',
    retrato: 'chico',
    bio: 'streamer de Fortaleza 🌵 live todo dia 21h. jogo de terror, jogo de navio e jogo que eu não sei jogar',
    local: 'Brasil (Ceará)',
    criadoEm: '2024-02-09T20:12:00-03:00',
    seguidores: 212000,
    seguindo: 188,
    extra: { curtidasTotal: 4800000, mudancasNome: 0 },
  }),
  perf({
    id: 'tt_jessica',
    handle: 'jess_doces_jlle',
    nome: 'Jéssica Amaral 🧁',
    pessoa: 'jessica',
    retrato: 'jessica',
    bio: 'doces artesanais em Joinville 🍰 encomendas no ZapZap (47) 9 0000-5512',
    local: 'Brasil (Santa Catarina)',
    criadoEm: '2021-03-15T10:00:00-03:00',
    seguidores: 8400,
    seguindo: 610,
    extra: { curtidasTotal: 96000 },
  }),
  perf({
    id: 'tt_tati',
    handle: 'tati_modkraken',
    nome: 'Tati 🦑',
    pessoa: 'tati',
    retrato: 'tati',
    bio: 'mod do @kraken_ce. cortes, bans e paciência',
    local: 'Brasil (Ceará)',
    criadoEm: '2024-04-20T22:00:00-03:00',
    seguidores: 11200,
    seguindo: 240,
    extra: { curtidasTotal: 310000 },
  }),
  perf({
    id: 'tt_fernando',
    handle: 'fernandohype',
    nome: 'Fernando Hype 🚀',
    pessoa: 'fernando',
    retrato: 'fernando',
    bio: 'TECNOLOGIA E MENTALIDADE. curso Hacker Ético em 7 Dias 👇',
    local: 'Brasil (Santa Catarina)',
    site: 'fernandohype.exemplo/curso',
    criadoEm: '2020-06-01T10:00:00-03:00',
    seguidores: 840000,
    seguindo: 30,
    verificado: true,
    extra: { curtidasTotal: 21000000 },
  }),
  perf({
    id: 'tt_megalar',
    handle: 'megalaroficial',
    nome: 'MegaLar',
    bio: 'Tudo para sua casa 🏠 1.200 lojas. Cyber Monday vem aí!',
    local: 'Brasil (São Paulo)',
    site: 'megalar.exemplo',
    criadoEm: '2020-09-10T10:00:00-03:00',
    seguidores: 390000,
    seguindo: 4,
    verificado: true,
    extra: { curtidasTotal: 2700000 },
  }),
  perf({
    id: 'tt_fofoca',
    handle: 'fofocadefortal',
    nome: 'Fofoca de Fortal 👀',
    bio: 'tudo que acontece em Fortaleza, confirmado ou não',
    local: 'Brasil (Ceará)',
    criadoEm: '2022-01-05T10:00:00-03:00',
    seguidores: 156000,
    seguindo: 900,
    extra: { curtidasTotal: 6200000 },
  }),
];

export const posts: Post[] = [
  // ======== Chico: vídeos ========
  video('tt_chico_primeiro', 'tt_kraken_ce', '2024-02-10T21:30:00-03:00', 'primeiro vídeo do canal e eu não sei o que tô fazendo 🦑 me segue que amanhã tem live #gamer #fortaleza', cena('VID_20240210_213012.mp4', 'Rapaz de cabelo cacheado e camiseta de time, num quarto pequeno com parede azul e ventilador de pé, acenando para a câmera meio sem jeito. Ring light refletida nos óculos.'), {
    curtidas: 1200,
    compartilhamentos: 40,
    visualizacoes: 18000,
  }),
  video('tt_chico_tutorial', 'tt_kraken_ce', '2026-10-15T23:50:00-03:00', 'morri pro tutorial. de novo. o jogo tinha uma SETA. #terror #fail', cena('VID_20261015_235012.mp4', 'Recorte de live: Chico com fone gigante grita quando um boneco aparece na tela; o chat no canto explode em risadas. Relógio do canto da tela marca 23:41.'), {
    curtidas: 98000,
    compartilhamentos: 4100,
    visualizacoes: 1200000,
    fixado: true,
  }),
  video('tt_chico_jumpscare', 'tt_kraken_ce', '2026-11-12T22:40:00-03:00', 'quando o chat pede jumpscare e eu não tava preparado 😭 #terror', cena('VID_20261112_224008.mp4', 'Chico de costas para a câmera, encolhido na cadeira gamer vermelha, cobrindo o rosto com o boné. Na tela, um corredor escuro de hospital abandonado.'), {
    curtidas: 54000,
    compartilhamentos: 2200,
    visualizacoes: 610000,
  }),
  video('tt_chico_melhores', 'tt_kraken_ce', '2026-11-25T13:00:00-03:00', 'melhores momentos da live de ontem: o navio afundou 3 vezes e a culpa foi do chat #jogodenavio', cena('VID_20261125_130044.mp4', 'Compilação: um navio pirata de jogo afundando enquanto Chico narra desesperado; texto na tela "TERCEIRA VEZ".'), {
    curtidas: 41000,
    compartilhamentos: 1300,
    visualizacoes: 480000,
  }),
  video('tt_chico_corte_2611', 'tt_kraken_ce', '2026-11-27T02:30:00-03:00', 'corte da maratona de hoje: 22h40 o zumbi me pegou na escada e eu xinguei em três idiomas que eu nem falo 💀 #terror #live', cena('VID_20261127_023015.mp4', 'Recorte de live com a webcam do Chico no canto inferior: ele pula da cadeira quando um zumbi surge na escada do jogo. O relógio do sistema no canto da tela mostra 22:40 de 26/11. O contador da live marca 4.187 espectadores.'), {
    curtidas: 120000,
    compartilhamentos: 8800,
    visualizacoes: 1900000,
  }),
  video('tt_chico_desabafo', 'tt_kraken_ce', '2026-11-28T10:00:00-03:00', 'preciso falar. eu não sou hacker. eu não sei programar. eu tava em live, vocês viram. a minha mãe tá com medo de sair de casa. por favor parem de mandar ameaça 🙏', cena('VID_20261128_100003.mp4', 'Chico sentado na cama, sem a ring light, olhos inchados, falando direto para o celular. Ao fundo, a cadeira gamer vazia e o PC desligado. Ele mostra no celular o histórico de lives com a do dia 26/11.'), {
    curtidas: 610000,
    compartilhamentos: 98000,
    visualizacoes: 7400000,
  }),
  com('tt_chico_desabafo_c1', 'tt_tati', 'tt_chico_desabafo', '2026-11-28T10:04:00-03:00', 'eu moderei aquela live do começo ao fim. 21h até 1h30. quem acusa o Chico tá acusando 4 mil testemunhas de mentir', 88000),
  com('tt_chico_desabafo_c2', 'tt_fofoca', 'tt_chico_desabafo', '2026-11-28T10:20:00-03:00', 'gente... e se não for ele mesmo? 👀', 12000),
  com('tt_chico_desabafo_c3', 'tt_tati', 'tt_chico_desabafo_c2', '2026-11-28T10:22:00-03:00', '"e se" vocês postaram o vídeo acusando ele ontem com 2 milhões de views', 41000),
  com('tt_chico_desabafo_c4', 'tt_fernando', 'tt_chico_desabafo', '2026-11-28T11:00:00-03:00', 'força mano 🙏 mas analisando friamente o padrão do nickname ainda é intrigante. vou fazer um vídeo explicando', 230),
  com('tt_chico_desabafo_c5', 'tt_kraken_ce', 'tt_chico_desabafo_c4', '2026-11-28T11:15:00-03:00', 'meu nick é por causa de um monstro de jogo de navio, Fernando. pelo amor de Deus', 52000),
  com('tt_chico_corte_c1', 'tt_tati', 'tt_chico_corte_2611', '2026-11-27T02:41:00-03:00', 'o grito das 22h40 vai pro hall da fama do canal 💀', 9100),

  // ======== Chico: lives (álibi) ========
  {
    id: 'tt_chico_live_2411',
    rede: R,
    autor: 'tt_kraken_ce',
    data: '2026-11-24T21:00:00-03:00',
    titulo: 'JOGO DE NAVIO ATÉ AFUNDAR 🚢',
    texto: 'live de segunda, chat decide a rota',
    visualizacoes: 2600,
    extra: { live: true, inicio: '2026-11-24T21:00:00-03:00', fim: '2026-11-25T00:20:00-03:00', pico: 2600 },
  },
  {
    id: 'tt_chico_live_2511',
    rede: R,
    autor: 'tt_kraken_ce',
    data: '2026-11-25T21:05:00-03:00',
    titulo: 'terça do terror 👻',
    texto: 'jogo novo, medo velho',
    visualizacoes: 3100,
    extra: { live: true, inicio: '2026-11-25T21:05:00-03:00', fim: '2026-11-26T00:45:00-03:00', pico: 3100 },
  },
  {
    id: 'tt_chico_live_2611',
    rede: R,
    autor: 'tt_kraken_ce',
    data: '2026-11-26T21:00:00-03:00',
    titulo: 'MARATONA DE TERROR ATÉ CAIR 🦑👻',
    texto: 'quarta-feira de maratona, só para de madrugada',
    visualizacoes: 4200,
    midia: [cena('VID_20261126_210000.mp4', 'Capa da live: Chico de fone e moletom, iluminação roxa, segurando uma lanterna de brinquedo. Título na tela: MARATONA DE TERROR ATÉ CAIR.')],
    extra: {
      live: true,
      inicio: '2026-11-26T21:00:00-03:00',
      fim: '2026-11-27T01:30:00-03:00',
      pico: 4200,
      chat: [
        { h: '21:00', u: 'tati_modkraken', t: 'boa noite chat 🦑 regras de sempre, sem spam e sem pedir VIP' },
        { h: '21:03', u: 'kraken_ce', t: '(na voz) hoje eu não durmo, hoje é até cair' },
        { h: '21:40', u: 'leo_ce_gamer', t: 'CHICO OLHA A PORTA' },
        { h: '22:15', u: 'marina.lima', t: 'ele vai morrer no corredor de novo, aposto' },
        { h: '22:39', u: 'kraken_ce', t: '(na voz) tá quieto demais, chat, tá quieto demais' },
        { h: '22:40', u: 'leo_ce_gamer', t: 'ESCADAAAA' },
        { h: '22:40', u: 'tati_modkraken', t: 'KKKKKKKKK ele gritou em francês' },
        { h: '22:41', u: 'pedrinho_fortal', t: 'morreu na escada de novo kkkkk' },
        { h: '22:42', u: 'kraken_ce', t: '(na voz) ninguém viu isso, ninguém viu' },
        { h: '23:30', u: 'tati_modkraken', t: 'recorde de espectadores no canal, 4 mil 😭' },
        { h: '00:55', u: 'marina.lima', t: 'são quase 1h e ele ainda tá vivo, milagre' },
        { h: '01:28', u: 'kraken_ce', t: '(na voz) chat, caí. boa noite, obrigado pelos 4,2 mil' },
      ],
    },
  },
  {
    id: 'tt_chico_live_2711',
    rede: R,
    autor: 'tt_kraken_ce',
    data: '2026-11-27T21:00:00-03:00',
    titulo: 'live curta, preciso falar com vocês',
    texto: 'não vou jogar hoje',
    visualizacoes: 9800,
    extra: {
      live: true,
      inicio: '2026-11-27T21:00:00-03:00',
      fim: '2026-11-27T21:38:00-03:00',
      pico: 9800,
      chat: [
        { h: '21:01', u: 'tati_modkraken', t: 'gente, modo lento ativado. ataque e endereço é ban na hora' },
        { h: '21:05', u: 'anon_9921', t: 'HACKER CONFESSA' },
        { h: '21:05', u: 'tati_modkraken', t: 'banido' },
        { h: '21:20', u: 'kraken_ce', t: '(na voz) eu tava aqui com vocês quarta à noite, vocês sabem' },
        { h: '21:37', u: 'kraken_ce', t: '(na voz) vou encerrar, tão mandando coisa da minha família' },
      ],
    },
  },

  // ======== Jéssica: o vídeo que mostra o fundo ========
  video('tt_jessica_brigadeiro', 'tt_jessica', '2026-10-05T16:00:00-03:00', 'brigadeiro gourmet de pistache, receita no próximo vídeo 💚 #doces #joinville', cena('VID_20261005_160021.mp4', 'Mãos com luvas enrolando brigadeiros verdes numa bancada de granito escuro, forminhas douradas ao lado.'), {
    curtidas: 3100,
    visualizacoes: 41000,
  }),
  video('tt_jessica_bolo', 'tt_jessica', '2026-11-21T22:10:00-03:00', 'bolo de chocolate com morango pra encomenda de sábado 🍫🍓 participação especial do namorado que não larga o pc nem pra provar #confeitaria #joinville', cena('VID_20261121_221034.mp4', 'Jéssica decora um bolo de chocolate com morangos na cozinha de um apartamento. Ao fundo, pela porta aberta do quarto, um rapaz de costas no computador, fone no pescoço. No canto do monitor principal, um adesivo de polvo roxo. No segundo monitor, uma janela do Discórdia aberta, com lista de canais à esquerda e um ícone de peixe no servidor selecionado. Ele não percebe que está sendo filmado.'), {
    curtidas: 2400,
    compartilhamentos: 90,
    visualizacoes: 28000,
    local: 'Joinville, SC',
  }),
  com('tt_jessica_bolo_c1', 'tt_jessica', 'tt_jessica_bolo', '2026-11-21T22:30:00-03:00', 'ele nem percebeu que tava sendo filmado kkkk ficou 3h no pc e o bolo ficou pronto antes dele', 310),
  video('tt_jessica_bf', 'tt_jessica', '2026-11-27T15:00:00-03:00', 'black friday da confeitaria: 3 brigadeiros por 10 🍫 e o namorado sumido em "projeto de cliente" desde quinta #blackfriday', cena('VID_20261127_150040.mp4', 'Vitrine de doces com plaquinha de lousa escrito "BLACK FRIDAY 3 por 10". A porta do quarto, ao fundo, está fechada.'), {
    curtidas: 1900,
    visualizacoes: 22000,
  }),

  // ======== Linchamento e defesa ========
  video('tt_fofoca_acusa', 'tt_fofoca', '2026-11-27T12:00:00-03:00', 'STREAMER DE FORTALEZA seria o hacker que ameaça a MegaLar?? 😱 mesmo nome, mesmo polvo, "salve pro pessoal de Fortaleza". o que vocês acham? #fofoca #fortaleza #megalar', cena('VID_20261127_120011.mp4', 'Tela verde com print borrado do Piu e foto do Chico com um círculo vermelho e emojis de interrogação. Música de suspense.'), {
    curtidas: 310000,
    compartilhamentos: 64000,
    visualizacoes: 2100000,
  }),
  com('tt_fofoca_acusa_c1', 'tt_tati', 'tt_fofoca_acusa', '2026-11-27T12:30:00-03:00', 'ele tava em live na hora. o histórico tá no perfil dele, aba Lives. apaga isso', 54000),
  com('tt_fofoca_acusa_c2', 'tt_fofoca', 'tt_fofoca_acusa_c1', '2026-11-27T12:41:00-03:00', 'a gente só pergunta, quem julga é o público 🤷', 900),
  video('tt_fernando_analise', 'tt_fernando', '2026-11-27T13:00:00-03:00', 'O HACKER DA MEGALAR É ESSE STREAMER? 🤯 analisei o caso com meus 15 anos de tecnologia. spoiler: o padrão de nickname NÃO MENTE #hacker #ransomware #mentalidade', cena('VID_20261127_130002.mp4', 'Fernando de óculos escuros dentro de um carro, apontando para prints flutuando na tela com setas vermelhas. Legenda grande: "MESMO NICK = MESMA PESSOA".'), {
    curtidas: 420000,
    compartilhamentos: 51000,
    visualizacoes: 3600000,
  }),
  com('tt_fernando_analise_c1', 'tt_tati', 'tt_fernando_analise', '2026-11-27T13:20:00-03:00', 'Fernando, ele tava em live com 4 mil pessoas. vai estudar antes de destruir a vida de alguém', 97000),
  video('tt_tati_prova', 'tt_tati', '2026-11-27T20:00:00-03:00', 'compilado pra quem ainda acha que foi o Chico: o anúncio saiu 22h40 de quarta. olha onde ele tava às 22h40 👇 #justiçapelochico', cena('VID_20261127_200019.mp4', 'Tela dividida: à esquerda, gravação da live do Chico com o relógio do sistema mostrando 22:40 e o contador de espectadores; à direita, o chat rolando com mensagens de 22:40 e 22:41 zoando ele por morrer na escada.'), {
    curtidas: 260000,
    compartilhamentos: 88000,
    visualizacoes: 1700000,
  }),

  // ======== MegaLar: como se nada estivesse acontecendo ========
  video('tt_megalar_cyber', 'tt_megalar', '2026-11-28T09:00:00-03:00', 'CYBER MONDAY MEGALAR 🏠💻 segunda tem desconto que derruba (no bom sentido) #cybermonday #megalar', cena('VID_20261128_090005.mp4', 'Mascote de capacete laranja dançando entre prateleiras de tintas com caixas de "70% OFF" caindo do teto. Texto: "Plataforma 100% segura".'), {
    curtidas: 8800,
    compartilhamentos: 400,
    visualizacoes: 290000,
  }),
  com('tt_megalar_cyber_c1', 'tt_fofoca', 'tt_megalar_cyber', '2026-11-28T09:30:00-03:00', '"plataforma 100% segura" e o hacker com contagem regressiva 💀', 31000),
];
