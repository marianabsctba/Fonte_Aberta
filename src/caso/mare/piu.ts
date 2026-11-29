// Conteúdo do Piu no caso Maré Baixa (ver docs/biblia.md)
import type { Midia, Perfil, Post } from '../../motor/tipos';

const R = 'piu' as const;

function perf(p: Omit<Perfil, 'rede'>): Perfil {
  return { rede: R, ...p };
}

function pp(id: string, autor: string, data: string, texto: string, extra: Partial<Post> = {}): Post {
  return { id, rede: R, autor, data, texto, ...extra };
}

function foto(id: string, descricao: string, extra: Partial<Midia> = {}): Midia {
  return { id, tipo: 'foto', descricao, ...extra };
}

export const perfis: Perfil[] = [
  perf({
    id: 'piu_tblemes',
    handle: 'tblemes',
    nome: 'Thiago L',
    pessoa: 'thiago',
    retrato: 'thiago',
    bio: 'dev. café. código. 🐙',
    local: 'SC',
    criadoEm: '2019-04-02T19:20:00-03:00',
    seguidores: 87,
    seguindo: 213,
    suspeito: true,
    capa: 'linear-gradient(120deg,#0d2b3a,#06141c)',
  }),
  perf({
    id: 'piu_kraken_ce',
    handle: 'Kraken_CE',
    nome: 'Chico 🦑 Kraken_CE',
    pessoa: 'chico',
    retrato: 'chico',
    bio: 'streamer de Fortaleza 🌵 jogo ruim com muita alegria. live todo dia às 21h no TikTaque. parcerias só pela DM',
    local: 'Fortaleza, CE',
    site: 'tiktaque.exemplo/@kraken_ce',
    criadoEm: '2024-02-11T15:02:00-03:00',
    seguidores: 31400,
    seguindo: 412,
    capa: 'linear-gradient(120deg,#5b1a8a,#ff6a3d)',
  }),
  perf({
    id: 'piu_patricia',
    handle: 'patimoura_tec',
    nome: 'Patrícia Moura',
    pessoa: 'patricia',
    retrato: 'patricia',
    bio: 'Jornalista de tecnologia. Cobri vazamento que você nem sabia que tinha vazado. Pautas e fontes: DM aberta.',
    local: 'São Paulo, SP',
    criadoEm: '2011-06-20T10:00:00-03:00',
    seguidores: 48200,
    seguindo: 1310,
    verificado: true,
  }),
  perf({
    id: 'piu_rafa',
    handle: 'rafakim_sec',
    nome: 'Rafa Kim 🔍',
    pessoa: 'rafa',
    retrato: 'rafa',
    bio: 'Pesquisador de segurança. Posto IoC de graça porque informação de ameaça não é figurinha rara. TLP:CLEAR por padrão. Opiniões minhas, erros também.',
    local: 'São Paulo, SP',
    criadoEm: '2014-09-03T21:00:00-03:00',
    seguidores: 22100,
    seguindo: 890,
    capa: 'linear-gradient(120deg,#0b3d2e,#071a14)',
  }),
  perf({
    id: 'piu_debora',
    handle: 'debinha_nunes',
    nome: 'Débora 🌻',
    pessoa: 'debora',
    retrato: 'debora',
    bio: 'RH de dia, ansiosa em tempo integral. opiniões não representam meu empregador (graças a Deus)',
    local: 'Barueri, SP',
    criadoEm: '2016-01-14T12:00:00-03:00',
    seguidores: 341,
    seguindo: 502,
  }),
  perf({
    id: 'piu_otavio',
    handle: 'otavioprado',
    nome: 'Otávio Prado Reis',
    pessoa: 'otavio',
    retrato: 'otavio',
    bio: 'CISO @MegaLarOficial. Fundador da Escudo Prado Consultoria. Palestrante. Segurança é cultura, não ferramenta. Opiniões são minhas.',
    local: 'São Paulo, SP',
    site: 'escudoprado.exemplo',
    criadoEm: '2012-03-08T09:00:00-03:00',
    seguidores: 12800,
    seguindo: 640,
    verificado: true,
    capa: 'linear-gradient(120deg,#1b2a4a,#0a0f1d)',
  }),
  perf({
    id: 'piu_fernando',
    handle: 'fernandohype',
    nome: 'Fernando Hype 🚀',
    pessoa: 'fernando',
    retrato: 'fernando',
    bio: 'Tecnologia, cripto, IA e MENTALIDADE. 1,2 mi na soma das redes. Curso Hacker Ético em 7 Dias no link 👇',
    local: 'Balneário Camboriú, SC',
    site: 'fernandohype.exemplo/curso',
    criadoEm: '2019-11-11T11:11:00-03:00',
    seguidores: 386000,
    seguindo: 120,
    verificado: true,
    capa: 'linear-gradient(120deg,#ff3d8b,#6a00ff)',
  }),
  perf({
    id: 'piu_megalar',
    handle: 'MegaLarOficial',
    nome: 'MegaLar',
    bio: 'Tudo para sua casa, do tijolo ao abajur. 1.200 lojas no Brasil. Atendimento: @MegaLarAjuda',
    local: 'Barueri, SP',
    site: 'megalar.exemplo',
    criadoEm: '2010-05-03T09:00:00-03:00',
    seguidores: 512000,
    seguindo: 18,
    verificado: true,
    capa: 'linear-gradient(120deg,#e85d04,#9d0208)',
  }),
  perf({
    id: 'piu_megalar_ajuda',
    handle: 'MegaLarAjuda',
    nome: 'MegaLar Ajuda',
    bio: 'Canal oficial de atendimento da MegaLar. Seg a sáb, 8h às 20h. Sentimos muito pelo transtorno 😔',
    local: 'Barueri, SP',
    criadoEm: '2013-02-01T09:00:00-03:00',
    seguidores: 41200,
    seguindo: 3,
    verificado: true,
  }),
  perf({
    id: 'piu_jessica',
    handle: 'jess_doces_jlle',
    nome: 'Jéssica Amaral 🧁',
    pessoa: 'jessica',
    retrato: 'jessica',
    bio: 'doceira em Joinville 🍰 encomendas pelo ZapZap (47) 9 0000-5512. namorada do dev mais sumido de SC',
    local: 'Joinville, SC',
    criadoEm: '2018-07-22T14:00:00-03:00',
    seguidores: 1830,
    seguindo: 690,
    capa: 'linear-gradient(120deg,#f7a1c4,#8a2b55)',
  }),
  perf({
    id: 'piu_luana',
    handle: 'luaribeiro',
    nome: 'Lu Ribeiro',
    pessoa: 'luana',
    retrato: 'luana',
    bio: 'fisioterapeuta, chopp de vinho e fofoca de qualidade',
    local: 'Joinville, SC',
    criadoEm: '2017-03-30T20:00:00-03:00',
    seguidores: 612,
    seguindo: 701,
  }),
  perf({
    id: 'piu_tati',
    handle: 'tati_modkraken',
    nome: 'Tati 🦑 mod',
    pessoa: 'tati',
    retrato: 'tati',
    bio: 'moderadora das lives do @Kraken_CE. não, eu não vou te dar VIP. Fortaleza 🌵',
    local: 'Fortaleza, CE',
    criadoEm: '2024-05-02T22:00:00-03:00',
    seguidores: 2930,
    seguindo: 377,
  }),
  perf({
    id: 'piu_marcos',
    handle: 'marcosdib_mgl',
    nome: 'Marcos Dib',
    pessoa: 'marcos',
    retrato: 'marcos',
    bio: 'Gerente de loja MegaLar unidade Mooca 🔨 promoção boa é a que acaba no estoque',
    local: 'São Paulo, SP',
    criadoEm: '2015-08-10T08:00:00-03:00',
    seguidores: 922,
    seguindo: 410,
  }),
  perf({
    id: 'piu_bruna',
    handle: 'bruna_tvrs',
    nome: 'Bruna Tavares',
    pessoa: 'bruna',
    retrato: 'bruna',
    bio: 'CTI na Lupa Ácida. Atribuição é ciência, não vibe. Se você tem certeza absoluta, você não leu o suficiente.',
    local: 'Curitiba, PR',
    site: 'lupaacida.exemplo',
    criadoEm: '2013-10-05T23:00:00-03:00',
    seguidores: 5410,
    seguindo: 480,
  }),
  perf({
    id: 'piu_vera',
    handle: 'vera_kow',
    nome: 'Vera Kowalski',
    pessoa: 'vera',
    retrato: 'vera',
    bio: 'Lupa Ácida Inteligência. 22 anos de perícia. Café passado, nunca cápsula.',
    local: 'Curitiba, PR',
    site: 'lupaacida.exemplo',
    criadoEm: '2012-01-09T07:00:00-03:00',
    seguidores: 3120,
    seguindo: 98,
  }),
  perf({
    id: 'piu_helio',
    handle: 'helio_fontana_adv',
    nome: 'Dr. Hélio Fontana',
    pessoa: 'helio',
    retrato: 'helio',
    bio: 'ADVOGADO. LGPD, MARCO CIVIL E PACIÊNCIA. NÃO ATENDO PELO PIU.',
    local: 'Curitiba, PR',
    criadoEm: '2020-04-01T10:00:00-03:00',
    seguidores: 781,
    seguindo: 12,
  }),
  perf({
    id: 'piu_nelson',
    handle: 'nelson_uchoa',
    nome: 'Nelson Uchôa',
    pessoa: 'nelson',
    retrato: 'nelson',
    bio: 'coordeno um SOC. durmo por amostragem.',
    local: 'Barueri, SP',
    criadoEm: '2014-02-17T02:00:00-03:00',
    seguidores: 412,
    seguindo: 300,
  }),
  perf({
    id: 'piu_justiceiro',
    handle: 'justiceiro_br_',
    nome: 'Justiceiro Digital 🇧🇷',
    bio: 'expondo hacker, golpista e quem mais o algoritmo mandar. não apago nada. #exposed',
    criadoEm: '2022-08-19T03:00:00-03:00',
    seguidores: 54300,
    seguindo: 12,
    capa: 'linear-gradient(120deg,#222,#5a0000)',
  }),
  perf({
    id: 'piu_urgente',
    handle: 'urgentetech',
    nome: 'Urgente Tech ⚡',
    bio: 'Notícias de tecnologia antes de qualquer um. Inclusive antes de confirmar.',
    criadoEm: '2018-12-01T12:00:00-03:00',
    seguidores: 212000,
    seguindo: 40,
    verificado: true,
  }),
  perf({
    id: 'piu_reclamao',
    handle: 'clienteirritado_sp',
    nome: 'Rogério da Silva',
    bio: 'pai, palmeirense, esperando uma entrega desde outubro',
    local: 'Guarulhos, SP',
    criadoEm: '2021-06-06T18:00:00-03:00',
    seguidores: 118,
    seguindo: 240,
  }),
  perf({
    id: 'piu_memes',
    handle: 'blackfraude',
    nome: 'Black Fraude',
    bio: 'a metade do dobro desde 2010. memes de consumo e desespero',
    criadoEm: '2016-11-25T00:00:00-03:00',
    seguidores: 98400,
    seguindo: 15,
  }),
  perf({
    id: 'piu_rayssa',
    handle: 'rayssa_cearense',
    nome: 'Rayssa 🌵',
    bio: 'professora de português em Fortaleza. corrijo placa, cardápio e anúncio de hacker',
    local: 'Fortaleza, CE',
    criadoEm: '2015-04-12T19:00:00-03:00',
    seguidores: 1460,
    seguindo: 520,
  }),
];

// ---------------------------------------------------------------- posts
export const posts: Post[] = [
  // ======== Thiago (tblemes): pouco post, muito rastro ========
  pp('piu_tblemes_cafe', 'piu_tblemes', '2025-03-08T23:41:00-03:00', 'pq msm que todo bug aparece exatamente quando o café acaba ☕', { curtidas: 3 }),
  pp('piu_tblemes_pesca', 'piu_tblemes', '2025-09-21T07:18:00-03:00', 'maré baixa, peixe na rede 🎣', {
    curtidas: 9,
    local: 'São Francisco do Sul, SC',
    midia: [foto('IMG_20250921_071833.jpg', 'Amanhecer numa praia de baía com a maré bem baixa. Uma rede de pesca estendida na areia molhada com três peixes pequenos. Ao fundo, morros com mata e um navio cargueiro.', { exif: { Câmera: 'Google Pixel 7', Data: '2025:09:21 07:18:33' } })],
  }),
  pp('piu_tblemes_freela', 'piu_tblemes', '2026-06-12T16:05:00-03:00', 'cliente pediu um scraper "simples" pra ontem. slk, ontem eu tava dormindo kkkkj', { curtidas: 5, compartilhamentos: 1 }),
  pp('piu_tblemes_python', 'piu_tblemes', '2026-10-02T22:30:00-03:00', 'atualizei o python e quebrou metade das libs do projeto. pq msm eu faço isso numa sexta', { curtidas: 4 }),
  pp('piu_tblemes_historica', 'piu_tblemes', '2026-11-20T21:13:00-03:00', 'semana que vem vai ser histórica kkkkj 🌊', {
    curtidas: 6,
    visualizacoes: 412,
    apagadoEm: '2026-11-27T08:00:00-03:00',
  }),
  pp('piu_tblemes_resp_jess', 'piu_tblemes', '2026-11-21T00:52:00-03:00', '@jess_doces_jlle só mais um commit amor kkkkj', { respondeA: 'piu_jessica_dev', curtidas: 2 }),

  // ======== Jéssica e Luana (Joinville) ========
  pp('piu_jessica_ninho', 'piu_jessica', '2026-08-14T15:20:00-03:00', 'bolo de pote de ninho com morango saindo agora 🍓 encomendas abertas pro fim de semana, chama no ZapZap', {
    curtidas: 48,
    midia: [foto('IMG_20260814_151902.jpg', 'Seis potes de vidro com camadas de massa branca, creme de leite em pó e morango, enfileirados numa bancada de mármore claro com fita rosa.')],
  }),
  pp('piu_luana_oktober', 'piu_luana', '2026-10-11T23:58:00-03:00', 'Oktoberfest com o casal mais grudento de Joinville 🍻 @jess_doces_jlle larga o celular e bebe', { curtidas: 21, local: 'Blumenau, SC' }),
  pp('piu_jessica_dev', 'piu_jessica', '2026-11-21T00:40:00-03:00', 'meu dev favorito virou a noite de novo no pc, falei que se ele não dormir eu desligo o disjuntor 🙄 @tblemes', { curtidas: 37 }),
  pp('piu_luana_resp_jess', 'piu_luana', '2026-11-21T08:10:00-03:00', 'amiga o Thi e aquele PC são um casal, você é a amante 😂', { respondeA: 'piu_jessica_dev', curtidas: 19 }),
  pp('piu_jessica_bf', 'piu_jessica', '2026-11-27T10:15:00-03:00', 'black friday na confeitaria: brigadeiro 3 por 10 🍫 e o namorado sumido no quarto desde ontem de noite, normal', { curtidas: 29 }),
  pp('piu_luana_sumido', 'piu_luana', '2026-11-27T22:05:00-03:00', 'alguém viu o Thi? a Jess disse que ele não sai do quarto desde quinta, nem pro bolo de chocolate ele saiu. isso é grave', { curtidas: 11 }),
  pp('piu_jessica_resp_lu', 'piu_jessica', '2026-11-27T22:31:00-03:00', 'diz que é "um projeto grande de um cliente". cliente que paga bem e não deixa dormir, conheço o tipo kkk', { respondeA: 'piu_luana_sumido', curtidas: 8 }),

  // ======== Chico (Kraken_CE) ========
  pp('piu_chico_bemvindo', 'piu_kraken_ce', '2024-02-12T19:00:00-03:00', 'criei o Piu do canal 🦑 Kraken_CE porque o kraken é o monstro do mar e eu sou o monstro de perder partida fácil. live no TikTaque toda noite', { curtidas: 210, compartilhamentos: 12 }),
  pp('piu_chico_calor', 'piu_kraken_ce', '2026-09-03T23:40:00-03:00', 'Fortaleza 31 graus às 23h. a live de hoje é oferecimento do ventilador de mesa e da força de vontade', { curtidas: 1840, compartilhamentos: 96 }),
  pp('piu_chico_tutorial', 'piu_kraken_ce', '2026-10-28T22:15:00-03:00', 'morri no tutorial. no TUTORIAL. o jogo literalmente tinha uma seta escrito "pule aqui"', { curtidas: 3120, compartilhamentos: 240 }),
  pp('piu_chico_live_aviso', 'piu_kraken_ce', '2026-11-26T20:30:00-03:00', 'HOJE TEM MARATONA DE TERROR ATÉ CAIR 🦑👻 21h no TikTaque, tragam coragem que eu não tenho\ntiktaque.exemplo/@kraken_ce', { curtidas: 2200, compartilhamentos: 180 }),
  pp('piu_chico_pos_live', 'piu_kraken_ce', '2026-11-27T01:42:00-03:00', '4,2 mil pessoas na live hoje 😭😭 recorde do canal. obrigado chat, vou dormir que meu coração não aguenta mais susto', { curtidas: 5400, compartilhamentos: 310 }),
  pp('piu_chico_wtf', 'piu_kraken_ce', '2026-11-27T11:20:00-03:00', 'gente por que meu nome tá nos assuntos do momento?? acabei de acordar e tenho 900 menções me chamando de hacker. eu??', { curtidas: 9800, compartilhamentos: 1200 }),
  pp('piu_chico_nao_sou_eu', 'piu_kraken_ce', '2026-11-28T05:00:00-03:00', 'não dormi. tô recebendo ameaça, mandaram foto da rua da minha mãe. NÃO SOU HACKER. eu mal sei usar o Excel. eu tava em live na hora que esse anúncio saiu, 4 mil pessoas viram. o nick Kraken_CE eu criei em 2024 por causa de um jogo de navio. por favor parem', {
    curtidas: 41200,
    compartilhamentos: 9800,
    visualizacoes: 1840000,
  }),
  pp('piu_chico_obrigado', 'piu_kraken_ce', '2026-11-29T14:00:00-03:00', 'obrigado a quem tá compartilhando o histórico das lives e a quem defendeu. a polícia disse pra eu guardar todos os prints das ameaças. hoje não vai ter live, vou ficar com minha mãe', { curtidas: 18700, compartilhamentos: 2100 }),

  // ======== Tati e Rayssa: a defesa ========
  pp('piu_tati_mod', 'piu_tati', '2026-11-20T23:10:00-03:00', 'banido número 47 da noite por pedir VIP em caps lock. o chat do @Kraken_CE é um zoológico e eu sou a tratadora', { curtidas: 320 }),
  pp('piu_tati_prova', 'piu_tati', '2026-11-27T13:10:00-03:00', 'pra quem tá acusando o Chico: ele tava em LIVE das 21h até 1h30, eu moderei a noite INTEIRA. o tal anúncio saiu 22h40, ele tava gritando com zumbi nessa hora. tem histórico de lives no perfil dele:\ntiktaque.exemplo/@kraken_ce/lives', {
    respondeA: 'piu_just_exposed',
    curtidas: 6100,
    compartilhamentos: 2400,
  }),
  pp('piu_tati_cansada', 'piu_tati', '2026-11-28T08:30:00-03:00', 'passei a madrugada banindo gente mandando endereço da família do Chico no chat. vocês não são justiceiros, vocês são o crime com wi-fi', { curtidas: 4300, compartilhamentos: 900 }),
  pp('piu_rayssa_nick', 'piu_rayssa', '2026-11-27T07:55:00-03:00', 'gente o perfil do menino diz "Ingressou em fevereiro de 2024". o tal hacker tem nick de fórum antigo. calma', { respondeA: 'piu_just_exposed', curtidas: 980 }),
  pp('piu_rayssa_arretado', 'piu_rayssa', '2026-11-28T09:40:00-03:00', 'professora de português e cearense falando: o "arretado" daquele anúncio tá usado todo errado. ninguém daqui escreve daquele jeito. é gente de fora fazendo sotaque de novela pra parecer nordestino', {
    respondeA: 'piu_just_choro',
    curtidas: 7300,
    compartilhamentos: 2900,
  }),
  pp('piu_rayssa_caranguejo', 'piu_rayssa', '2026-11-19T19:30:00-03:00', 'quinta-feira é dia de caranguejo e eu não abro mão. a dieta começa segunda (de 2031)', { curtidas: 140 }),

  // ======== Linchamento ========
  pp('piu_just_exposed', 'piu_justiceiro', '2026-11-27T06:30:00-03:00', 'EXPOSED 🚨 o hacker "Kraken" que vai derrubar a MegaLar é o streamer @Kraken_CE de Fortaleza. mesmo nome, mesmo bicho, e o anúncio manda "salve pro pessoal de Fortaleza". fala que é coincidência 🤡 #exposed #MegaLar', {
    curtidas: 8200,
    compartilhamentos: 3100,
    visualizacoes: 910000,
  }),
  pp('piu_reclamao_hacker', 'piu_reclamao', '2026-11-27T06:58:00-03:00', 'por isso que minha entrega não chega, o cara tava ocupado hackeando', { respondeA: 'piu_just_exposed', curtidas: 1200 }),
  pp('piu_memes_resp_exposed', 'piu_memes', '2026-11-27T07:20:00-03:00', 'investigação nível: o nome é parecido, então é a mesma pessoa. por esse método eu sou o Neymar', { respondeA: 'piu_just_exposed', curtidas: 3900 }),
  pp('piu_urgente_1', 'piu_urgente', '2026-11-27T08:10:00-03:00', '🚨 URGENTE: streamer cearense seria o hacker por trás de ameaça de ransomware contra a MegaLar, apontam internautas. #MegaLar #ransomware', {
    curtidas: 4100,
    compartilhamentos: 2600,
    visualizacoes: 1300000,
  }),
  pp('piu_just_endereco', 'piu_justiceiro', '2026-11-27T17:00:00-03:00', 'já descobriram o bairro do "Kraken" cearense. quem for de Fortaleza manda DM que eu passo. hacker tem que ter medo também #KrakenCE', {
    curtidas: 2900,
    compartilhamentos: 800,
  }),
  pp('piu_helio_endereco', 'piu_helio', '2026-11-27T18:30:00-03:00', 'DIVULGAR ENDEREÇO DE PESSOA E INCITAR GENTE A IR ATÉ LÁ PODE CONFIGURAR CRIME, ALÉM DE GERAR DANO MORAL INDENIZÁVEL. DADO PESSOAL NÃO VIRA PÚBLICO SÓ PORQUE VOCÊ ACHOU. APAGUE ISSO.', {
    respondeA: 'piu_just_endereco',
    curtidas: 2100,
    compartilhamentos: 400,
  }),
  pp('piu_justiceiro_resp_helio', 'piu_justiceiro', '2026-11-27T18:44:00-03:00', 'advogado de hacker kkkkk', { respondeA: 'piu_helio_endereco', curtidas: 310 }),
  pp('piu_just_choro', 'piu_justiceiro', '2026-11-28T09:00:00-03:00', 'o "hacker" agora postou chorando dizendo que não sabe usar Excel. lágrima de crocodilo 🐊 quem não deve não teme #KrakenCE', {
    curtidas: 3300,
    compartilhamentos: 700,
  }),
  pp('piu_urgente_2', 'piu_urgente', '2026-11-28T12:00:00-03:00', 'ATUALIZAÇÃO: internautas apontam que o streamer Kraken_CE estava ao vivo no horário do anúncio. Seguimos acompanhando. (Não vamos apagar o post anterior porque engajamento é engajamento.)', {
    curtidas: 1900,
    compartilhamentos: 320,
  }),
  pp('piu_memes_dois_krakens', 'piu_memes', '2026-11-28T20:00:00-03:00', 'o kraken do fórum: ameaça derrubar uma rede de 1.200 lojas\no kraken do TikTaque: morre pro primeiro zumbi do jogo\na internet: são a mesma pessoa', {
    curtidas: 22400,
    compartilhamentos: 6100,
  }),

  // ======== Patrícia: apurando ========
  pp('piu_patricia_rumor', 'piu_patricia', '2026-11-27T01:10:00-03:00', 'Apurando: grupo de ransomware que se apresenta como "Maré Baixa" anunciou num fórum .onion que vai cifrar uma grande varejista brasileira na madrugada de segunda, véspera da Cyber Monday. Tem contagem regressiva no ar. Sem confirmação da empresa ainda. Fontes, minha DM está aberta.', {
    curtidas: 1450,
    compartilhamentos: 980,
    visualizacoes: 210000,
  }),
  pp('piu_patricia_confirma', 'piu_patricia', '2026-11-27T10:40:00-03:00', 'Confirmado com duas fontes independentes: a varejista citada é a MegaLar. A empresa diz que "não há indícios de comprometimento". A contagem regressiva do grupo discorda. #MegaLar', {
    curtidas: 3300,
    compartilhamentos: 2100,
  }),
  pp('piu_patricia_streamer', 'piu_patricia', '2026-11-27T19:20:00-03:00', 'Sobre o streamer de Fortaleza: até agora não existe nada que ligue o Kraken_CE ao anúncio além de um apelido e um emoji. Não vou publicar nome de suspeito sem prova. E parem de mandar o endereço do menino, isso tem nome e está no Código Penal.', {
    curtidas: 8800,
    compartilhamentos: 3200,
  }),
  pp('piu_patricia_vpn', 'piu_patricia', '2026-11-28T16:00:00-03:00', 'Fonte de dentro da MegaLar, sob anonimato: uma VPN antiga "que ninguém lembrava que existia" ainda respondia até esta semana. Se o vetor for esse, é o clássico: o servidor que todo mundo esqueceu, menos o atacante.', {
    curtidas: 2700,
    compartilhamentos: 1500,
  }),
  pp('piu_patricia_silencio', 'piu_patricia', '2026-11-29T11:00:00-03:00', 'MegaLar segue sem comentar. No site de vazamento do grupo, o logo da empresa já aparece com o aviso "em breve". Prazo deles: segunda, 3h. A campanha de Cyber Monday da empresa continua no ar normalmente.', {
    curtidas: 1900,
    compartilhamentos: 870,
  }),
  pp('piu_patricia_antiga', 'piu_patricia', '2026-08-23T09:15:00-03:00', 'Rede regional de farmácias confirma "incidente cibernético". Fontes falam em ransomware de um grupo novo, com nota de resgate em português. Dados de clientes podem ter sido expostos.', { curtidas: 640, compartilhamentos: 410 }),

  // ======== Rafa: IoCs e bom senso ========
  pp('piu_rafa_farmacia', 'piu_rafa', '2026-08-23T21:40:00-03:00', 'Sobre o caso da farmácia: o grupo se chama Maré Baixa, nota de resgate em PT-BR, carteira BTC publicada no próprio site de vazamento (gente confiante). Ainda pouca coisa pública. Acompanhando.', { curtidas: 410, compartilhamentos: 160 }),
  pp('piu_rafa_ioc', 'piu_rafa', '2026-11-27T09:30:00-03:00', 'Maré Baixa (ransomware, PT-BR), IoCs TLP:CLEAR 🧵\n\nSite de vazamento: marebaixadnyepbvys4kwtso26pvbwu72jmvaofdbyehm3cor423inl4.onion\nLoader (SHA-256): cfd9c949536fb2720203230dd67480393d7ff587dff789e15d65100861c6f644\nC2 citado na análise pública no Colar: 203.0.113.66\n\nBloqueia, caça no EDR e depois agradece. Mapeamento ATT&CK vem na sequência.', {
    curtidas: 2600,
    compartilhamentos: 1900,
    visualizacoes: 180000,
  }),
  pp('piu_rafa_ioc_2', 'piu_rafa', '2026-11-27T09:36:00-03:00', 'Observação: hash de loader muda fácil (basta recompilar). Use como ponto de partida, não como verdade eterna. IP de C2 também gira. O que não gira tão fácil é o comportamento.', { respondeA: 'piu_rafa_ioc', curtidas: 880 }),
  pp('piu_rafa_nick', 'piu_rafa', '2026-11-27T21:00:00-03:00', 'Vi gente "atribuindo" o Maré Baixa a um streamer por causa do apelido. Lembrete grátis: nickname não é identificador único. Pivote por seletor forte (e-mail, carteira, certificado, reuso de infraestrutura), não por vibe.', {
    curtidas: 5100,
    compartilhamentos: 1800,
  }),
  pp('piu_rafa_ttp', 'piu_rafa', '2026-11-28T14:30:00-03:00', 'TTPs prováveis do Maré Baixa pelo histórico das vítimas: T1133 (serviços remotos externos), T1078 (contas válidas), T1486 (dados cifrados para impacto), T1490 (inibir recuperação do sistema). Se você tem VPN velha ligada "por causa do backup": desliga. Hoje. Antes do almoço.', {
    curtidas: 3400,
    compartilhamentos: 2200,
  }),
  pp('piu_rafa_cert', 'piu_rafa', '2026-11-29T09:00:00-03:00', 'Dica genérica de domingo: achou um domínio do ator? Olhe os logs de transparência de certificado. Tem atacante que reaproveita certificado do jeito que reaproveita senha. Às vezes o SAN conta uma história que o WHOIS esconde.', {
    curtidas: 1700,
    compartilhamentos: 640,
  }),

  // ======== Fernando Hype ========
  pp('piu_fernando_analise', 'piu_fernando', '2026-11-27T09:50:00-03:00', 'Analisei o caso do hacker da MegaLar. O padrão é CLARO: mesmo nickname = mesma pessoa. 15 anos de tecnologia não mentem. Fio 🧵👇', {
    curtidas: 12400,
    compartilhamentos: 2100,
    visualizacoes: 2100000,
  }),
  pp('piu_fernando_analise_2', 'piu_fernando', '2026-11-27T09:51:00-03:00', '1/ ransomware é um vírus que entra pelo wi-fi da loja e sequestra os arquivos. por isso NUNCA use o wi-fi da MegaLar', { respondeA: 'piu_fernando_analise', curtidas: 3100 }),
  pp('piu_fernando_analise_3', 'piu_fernando', '2026-11-27T09:52:00-03:00', '2/ dica de ouro: faça suas compras da Black Friday no 5G. hacker não consegue entrar no 5G porque é rápido demais', { respondeA: 'piu_fernando_analise_2', curtidas: 2800 }),
  pp('piu_fernando_analise_4', 'piu_fernando', '2026-11-27T09:53:00-03:00', '3/ quer aprender a se proteger de verdade? meu curso Hacker Ético em 7 Dias tá com 70% OFF de Black Friday 🚀 fernandohype.exemplo/curso', { respondeA: 'piu_fernando_analise_3', curtidas: 900 }),
  pp('piu_bruna_fernando', 'piu_bruna', '2026-11-27T10:20:00-03:00', '"mesmo nickname = mesma pessoa". Por esse critério todo "admin" do planeta é um homem só e ele está muito cansado. Fernando, isso não é atribuição, é horóscopo.', {
    respondeA: 'piu_fernando_analise',
    curtidas: 9700,
    compartilhamentos: 1400,
  }),
  pp('piu_rafa_fernando', 'piu_rafa', '2026-11-27T10:31:00-03:00', 'Fernando, ransomware não "entra pelo wi-fi da loja" e 5G não é colete à prova de bala. O vetor mais comum é acesso remoto exposto com credencial válida. Apaga o fio, sério.', {
    respondeA: 'piu_fernando_analise_2',
    curtidas: 4400,
  }),
  pp('piu_fernando_vpn', 'piu_fernando', '2026-11-28T18:00:00-03:00', 'Galera perguntando se VPN protege de ransomware. RESPOSTA: depende da mentalidade. Uma VPN com mentalidade fraca é só um túnel. Uma VPN com mentalidade forte é um ESCUDO 🛡️', { curtidas: 5200, compartilhamentos: 400 }),
  pp('piu_fernando_cripto', 'piu_fernando', '2026-10-14T12:00:00-03:00', 'Quem comprou a moeda que eu indiquei semana passada: segura. Quem não comprou: ainda dá tempo. Isso não é conselho financeiro, é visão 👁️', { curtidas: 2100 }),

  // ======== Otávio: o CISO que já sabia ========
  pp('piu_otavio_keynote', 'piu_otavio', '2026-09-20T18:00:00-03:00', 'Obrigado ao Fórum Varejo Seguro pelo convite para o keynote de encerramento. Mensagem central: segurança é cultura, não ferramenta. E cultura começa pelo orçamento. 🎤', {
    curtidas: 380,
    local: 'São Paulo, SP',
    midia: [foto('IMG_20260920_174410.jpg', 'Homem de terno sem gravata num palco com telão ao fundo escrito "Segurança é cultura, não ferramenta". Logotipo de uma consultoria com escudo no canto do telão.')],
  }),
  pp('piu_otavio_previsao', 'piu_otavio', '2026-11-10T08:30:00-03:00', 'Escrevi no ConectaIn sobre o que eu vejo vindo para o varejo brasileiro na semana da Cyber Monday. Quem trabalha com risco não pode ser pego de surpresa.\nconectain.exemplo/posts/cin_otavio_previsao', { curtidas: 210, compartilhamentos: 44 }),
  pp('piu_otavio_eu_avisei', 'piu_otavio', '2026-11-27T07:40:00-03:00', 'Há 17 dias alertei publicamente: varejo, semana da Cyber Monday, VPN legada como porta de entrada. Não é bola de cristal, é método. Empresas que precisarem de apoio em resposta a incidente: escudoprado.exemplo', {
    curtidas: 640,
    compartilhamentos: 120,
  }),
  pp('piu_otavio_streamer', 'piu_otavio', '2026-11-27T15:30:00-03:00', 'Sem entrar em detalhes de investigação em curso: os indícios públicos apontando para um indivíduo de Fortaleza são consistentes. Atribuição rápida importa. Quem demora para atribuir acaba pagando o resgate.', {
    curtidas: 1100,
    compartilhamentos: 300,
  }),
  pp('piu_rafa_otavio', 'piu_rafa', '2026-11-27T16:02:00-03:00', 'Otávio, com todo respeito: "indícios públicos" aqui são um apelido e um emoji. Atribuição apressada não evita resgate, só arruma um inocente pra capa do jornal. E atribuição nem é pré-requisito pra conter incidente.', {
    respondeA: 'piu_otavio_streamer',
    curtidas: 3800,
    compartilhamentos: 600,
  }),
  pp('piu_otavio_resp_rafa', 'piu_otavio', '2026-11-27T16:40:00-03:00', 'Rafael, respeito sua opinião de pesquisador independente. Quem está na cadeira de CISO precisa de respostas, não de ressalvas.', { respondeA: 'piu_rafa_otavio', curtidas: 150 }),
  pp('piu_otavio_cultura', 'piu_otavio', '2026-11-29T10:00:00-03:00', 'Em momentos de crise, liderança é transmitir calma. A MegaLar está preparada. E, para o mercado em geral, recomendo sempre ter um parceiro de resposta a incidentes já contratado antes de precisar.', { curtidas: 420 }),

  // ======== Débora: a pista falsa ========
  pp('piu_debora_senha', 'piu_debora', '2026-10-20T11:12:00-03:00', 'pedi pra TI resetar minha senha pela quarta vez esse mês. o rapaz do suporte já me chama pelo nome. eu nem sei o que é VPN, só sei que ela me odeia', { curtidas: 14 }),
  pp('piu_debora_promocao', 'piu_debora', '2026-11-03T18:45:00-03:00', 'promoveram alguém de fora pra coordenar a infra e o cara que segura aquilo há 6 anos ficou a ver navios. adivinha quem teve que escrever o comunicado "celebrando novas conquistas" 🙃', { curtidas: 22 }),
  pp('piu_debora_desabafo', 'piu_debora', '2026-11-24T19:30:00-03:00', 'escala de 12h na Black Friday, banco de horas que nunca vira folga e diretor falando de "família MegaLar". essa empresa vai quebrar e eu vou rir', { curtidas: 61, compartilhamentos: 4 }),
  pp('piu_debora_bf', 'piu_debora', '2026-11-27T12:30:00-03:00', 'trabalhando na Black Friday porque RH também é "essencial", aparentemente. o clima no escritório tá estranho hoje, o pessoal da TI tá todo trancado numa sala', { curtidas: 18 }),
  pp('piu_debora_medo', 'piu_debora', '2026-11-28T21:10:00-03:00', 'gente eu falei "vai quebrar e eu vou rir" no sentido de desabafo de segunda-feira. alguém da empresa printou. eu mal sei abrir anexo, eu juro', { curtidas: 40 }),

  // ======== MegaLar: propaganda como se nada estivesse acontecendo ========
  pp('piu_mgl_esquenta', 'piu_megalar', '2026-11-20T10:00:00-03:00', 'ESQUENTA BLACK FRIDAY 🔥 Furadeira de impacto de R$ 399 por R$ 389. É desconto, confia. megalar.exemplo/black', { curtidas: 310, compartilhamentos: 22 }),
  pp('piu_memes_furadeira', 'piu_memes', '2026-11-20T10:40:00-03:00', 'R$ 10 de desconto numa furadeira. a MegaLar inventou a black friday homeopática', { respondeA: 'piu_mgl_esquenta', curtidas: 5400 }),
  pp('piu_mgl_comecou', 'piu_megalar', '2026-11-27T00:01:00-03:00', 'COMEÇOU! 🏠 Black Friday MegaLar com até 70% OFF*\n*em itens selecionados, consulte o regulamento de 48 páginas. megalar.exemplo/black #BlackFriday', {
    curtidas: 2200,
    compartilhamentos: 400,
  }),
  pp('piu_reclamao_entrega', 'piu_reclamao', '2026-11-27T09:12:00-03:00', '@MegaLarOficial meu pedido está "saiu para entrega" desde 3 de outubro. ele saiu pra onde, pra Marte?', { respondeA: 'piu_mgl_comecou', curtidas: 410 }),
  pp('piu_ajuda_rogerio', 'piu_megalar_ajuda', '2026-11-27T09:40:00-03:00', 'Olá, Rogério! Sentimos muito pelo transtorno 😔 Pode nos chamar por DM com o número do pedido? Estamos aqui para ajudar! #MegaLarAjuda', { respondeA: 'piu_reclamao_entrega', curtidas: 3 }),
  pp('piu_reclamao_dm', 'piu_reclamao', '2026-11-27T09:44:00-03:00', 'já mandei DM 6 vezes. vocês responderam "sentimos muito pelo transtorno" 6 vezes. o transtorno sou eu já', { respondeA: 'piu_ajuda_rogerio', curtidas: 880 }),
  pp('piu_mgl_cyber', 'piu_megalar', '2026-11-28T10:00:00-03:00', 'Segunda tem CYBER MONDAY MegaLar 💻🏠 Prepare o carrinho! Nossa plataforma está mais segura e preparada do que nunca 🔒 #CyberMonday', {
    curtidas: 900,
    compartilhamentos: 120,
  }),
  pp('piu_memes_coragem', 'piu_memes', '2026-11-28T10:22:00-03:00', '"mais segura do que nunca" na semana em que tem um grupo de ransomware com contagem regressiva pra vocês. isso não é marketing, é esporte radical', {
    respondeA: 'piu_mgl_cyber',
    curtidas: 14800,
    compartilhamentos: 3900,
  }),
  pp('piu_mgl_cyber_2', 'piu_megalar', '2026-11-29T18:00:00-03:00', 'Faltam poucas horas para a Cyber Monday! 🚀 A partir de 00h de segunda, preços que derrubam (a concorrência, viu?) megalar.exemplo/cyber', { curtidas: 700, compartilhamentos: 80 }),

  // ======== Marcos, Nelson e o chão de loja ========
  pp('piu_marcos_porcelanato', 'piu_marcos', '2026-11-26T18:00:00-03:00', 'amanhã a loja Mooca abre às 6h! venham cedo que o porcelanato 60x60 tá bom demais e o estacionamento é pequeno. não briguem na fila de novo, por favor', { curtidas: 64 }),
  pp('piu_marcos_sistema', 'piu_marcos', '2026-11-27T14:00:00-03:00', 'sistema do caixa caindo de 10 em 10 minutos, mas é só o volume da Black Friday, né TI? né??', { curtidas: 120 }),
  pp('piu_marcos_papel', 'piu_marcos', '2026-11-29T08:00:00-03:00', 'pediram pra todas as lojas terem bloquinho de pedido em papel e calculadora "por precaução" pra segunda. 18 anos de MegaLar e nunca vi isso', { curtidas: 230, compartilhamentos: 40 }),
  pp('piu_nelson_telefone', 'piu_nelson', '2026-11-27T04:10:00-03:00', 'sexta-feira, 4h da manhã, Black Friday, e o telefone tocando. alguém aí já teve um fim de semana normal na vida? pergunto pra fazer um benchmark', { curtidas: 47 }),
  pp('piu_nelson_inventario', 'piu_nelson', '2026-11-28T03:30:00-03:00', 'café número 9. inventário de ativos é aquela coisa que toda empresa jura que tem, igual academia em janeiro', { curtidas: 310, compartilhamentos: 60 }),

  // ======== Lupa Ácida ========
  pp('piu_vera_regra', 'piu_vera', '2026-11-27T05:00:00-03:00', 'Regra da casa: ninguém atribui nada antes do segundo café. A internet já atribuiu antes do primeiro.', { curtidas: 520, compartilhamentos: 70 }),
  pp('piu_vera_fonte', 'piu_vera', '2026-07-02T08:00:00-03:00', 'Toda informação tem fonte e toda fonte tem interesse. O trabalho é descobrir os dois antes de acreditar em qualquer um.', { curtidas: 210 }),
  pp('piu_bruna_planos', 'piu_bruna', '2026-11-27T08:00:00-03:00', 'quinta à noite: "vou dormir cedo, amanhã é só Black Friday". sexta 3h: anúncio de ransomware. o universo lê meus planos e ri', { curtidas: 410 }),

  // ======== Memes e ruído de Black Friday ========
  pp('piu_memes_tv', 'piu_memes', '2026-11-26T19:00:00-03:00', 'eu: vou comprar uma TV na black\nmeu banco: "transação suspeita, bloqueamos"\nmeu banco quando eu caio no golpe do Pix: 👍', { curtidas: 31000, compartilhamentos: 8800 }),
  pp('piu_memes_metade', 'piu_memes', '2026-11-27T00:30:00-03:00', 'black friday é a única época do ano em que o preço cai 50% depois de subir 100% e todo mundo bate palma #BlackFriday', { curtidas: 18200, compartilhamentos: 5100 }),
  pp('piu_memes_megalar_caiu', 'piu_memes', '2026-11-27T12:00:00-03:00', 'hacker: vou derrubar a MegaLar segunda\nsite da MegaLar desde as 8h da manhã de sexta: 🫠', { curtidas: 26100, compartilhamentos: 7400 }),
  pp('piu_reclamao_frete', 'piu_reclamao', '2026-11-28T11:30:00-03:00', 'comprei um ventilador de R$ 120 com frete de R$ 89. o ventilador vem de carro forte?', { curtidas: 260 }),
];
