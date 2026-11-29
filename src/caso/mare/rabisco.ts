// Conteúdo do Rabisco no caso Maré Baixa (ver docs/biblia.md)
// Comunidades (subs) são perfis com extra.comunidade = true e handle 'r/<nome>'.
import type { Perfil, Post } from '../../motor/tipos';

const R = 'rabisco' as const;

function perf(p: Omit<Perfil, 'rede'>): Perfil {
  return { rede: R, ...p };
}

/** Post raiz (com título) num sub */
function topico(id: string, autor: string, canal: string, data: string, titulo: string, texto: string, extra: Partial<Post> = {}): Post {
  return { id, rede: R, autor, canal, data, titulo, texto, ...extra };
}

/** Comentário (respondeA aponta para o post ou outro comentário) */
function com(id: string, autor: string, respondeA: string, canal: string, data: string, texto: string, curtidas = 1, extra: Partial<Post> = {}): Post {
  return { id, rede: R, autor, respondeA, canal, data, texto, curtidas, ...extra };
}

function sub(id: string, nome: string, bio: string, membros: number, online: number, criadoEm: string, regras: string[]): Perfil {
  return perf({ id, handle: `r/${nome}`, nome: `r/${nome}`, bio, seguidores: membros, criadoEm, extra: { comunidade: true, online, regras } });
}

export const perfis: Perfil[] = [
  // ---------- comunidades ----------
  sub('rb_sub_redes', 'redes', 'Redes de computadores: roteamento, switching, BGP, Wi-Fi e o eterno "é DNS". Pedido de ajuda para atacar terceiros é removido e reportado.', 184000, 612, '2012-05-14T10:00:00-03:00', [
    'Seja civilizado',
    'Nada de pedidos para atacar, derrubar ou invadir o que não é seu',
    'Poste a topologia antes de pedir ajuda',
    'Não, não sabemos a senha do wi-fi do vizinho',
  ]),
  sub('rb_sub_fortaleza', 'Fortaleza', 'A comunidade de Fortaleza e região metropolitana. Praia, calor, caranguejo e reclamação de trânsito na Washington Soares.', 96400, 1840, '2013-02-02T10:00:00-03:00', [
    'Sem exposição de dados pessoais (endereço, telefone, família)',
    'Sem caça às bruxas',
    'Respeite o próximo, mesmo torcendo pro outro time',
  ]),
  sub('rb_sub_megalar', 'MegaLar', 'Espaço não oficial para clientes e funcionários da MegaLar. Não somos a empresa. Reclamação de entrega vai no SAC (boa sorte).', 12300, 88, '2019-08-30T10:00:00-03:00', [
    'Não poste dados de clientes nem documentos internos',
    'Sem caça a colega de trabalho',
    'Promoção falsa dá ban',
  ]),
  sub('rb_sub_seginfo', 'segurancainformacao', 'Segurança da informação em português: defesa, resposta a incidente, CTI, carreira. Ética primeiro. Nada de dado vazado.', 141000, 930, '2014-11-20T10:00:00-03:00', [
    'Não compartilhe dados vazados nem links para eles',
    'Sem tutorial de crime (pergunta de defesa é bem-vinda)',
    'Atribuição exige evidência, não palpite',
    'Marque IoCs com TLP quando aplicável',
  ]),
  sub('rb_sub_campinas', 'Campinas', 'Campinas e região. Barão Geraldo, Taquaral, Unicamp e as pamonhas.', 58200, 410, '2013-07-07T10:00:00-03:00', ['Sem spam', 'Sem dados pessoais de terceiros']),

  // ---------- pessoas ----------
  perf({
    id: 'rb_siri_stress',
    handle: 'siri_stress',
    nome: 'siri_stress',
    pessoa: 'kaique',
    retrato: 'kaique',
    bio: 'gamer, estudante, entusiasta de redes 📶',
    criadoEm: '2025-01-18T02:14:00-03:00',
    suspeito: true,
    extra: { karmaPosts: -38, karmaComentarios: 61 },
  }),
  perf({
    id: 'rb_rafakim',
    handle: 'rafakim',
    nome: 'Rafa Kim',
    pessoa: 'rafa',
    retrato: 'rafa',
    bio: 'pesquisador de segurança. IoCs no Piu: @rafakim_sec',
    criadoEm: '2015-03-10T10:00:00-03:00',
    extra: { karmaPosts: 8420, karmaComentarios: 31200, flair: 'Pesquisador verificado' },
  }),
  perf({
    id: 'rb_debinha_rh',
    handle: 'debinha_rh',
    nome: 'debinha_rh',
    pessoa: 'debora',
    retrato: 'debora',
    bio: 'RH cansada. Barueri.',
    criadoEm: '2021-02-01T19:00:00-03:00',
    extra: { karmaPosts: 412, karmaComentarios: 1880 },
  }),
  perf({
    id: 'rb_lei_seca',
    handle: 'lei_seca_br',
    nome: 'lei_seca_br',
    bio: 'advogado digital. comento lei, não dou consulta.',
    criadoEm: '2016-09-09T10:00:00-03:00',
    extra: { karmaPosts: 2300, karmaComentarios: 18900, flair: 'Advogado' },
  }),
  perf({
    id: 'rb_pacote_perdido',
    handle: 'pacote_perdido',
    nome: 'pacote_perdido',
    bio: 'TTL expirado desde 2014',
    criadoEm: '2014-06-01T10:00:00-03:00',
    extra: { karmaPosts: 5100, karmaComentarios: 44200 },
  }),
  perf({
    id: 'rb_noc_madrugada',
    handle: 'noc_da_madrugada',
    nome: 'noc_da_madrugada',
    bio: 'analista de NOC no turno da noite. já vi coisa.',
    criadoEm: '2017-12-12T03:00:00-03:00',
    extra: { karmaPosts: 3900, karmaComentarios: 27600, flair: 'Profissional de redes' },
  }),
  perf({
    id: 'rb_fortal_raiz',
    handle: 'fortal_raiz',
    nome: 'fortal_raiz',
    bio: 'nascido e criado na Parangaba',
    local: 'Fortaleza',
    criadoEm: '2020-04-04T10:00:00-03:00',
    extra: { karmaPosts: 640, karmaComentarios: 2200 },
  }),
  perf({
    id: 'rb_tati_mod',
    handle: 'tati_mod_kraken',
    nome: 'tati_mod_kraken',
    pessoa: 'tati',
    retrato: 'tati',
    bio: 'mod das lives do Kraken_CE',
    local: 'Fortaleza',
    criadoEm: '2024-06-15T22:00:00-03:00',
    extra: { karmaPosts: 120, karmaComentarios: 890 },
  }),
  perf({
    id: 'rb_cearense',
    handle: 'cearense_de_verdade',
    nome: 'cearense_de_verdade',
    bio: 'macho, tu num sabe nem o que é arretado',
    local: 'Fortaleza',
    criadoEm: '2018-01-30T10:00:00-03:00',
    extra: { karmaPosts: 1900, karmaComentarios: 12400 },
  }),
  perf({
    id: 'rb_ex_mgl_ti',
    handle: 'ex_mgl_ti',
    nome: 'ex_mgl_ti',
    bio: 'ex-TI de varejo. hoje vendo bolo de pote e durmo bem',
    criadoEm: '2023-05-20T10:00:00-03:00',
    extra: { karmaPosts: 710, karmaComentarios: 3300 },
  }),
  perf({
    id: 'rb_caixa_osasco',
    handle: 'caixa_mgl_osasco',
    nome: 'caixa_mgl_osasco',
    bio: 'operadora de caixa, 4 anos. aceito vale-refeição de presente',
    criadoEm: '2022-10-10T10:00:00-03:00',
    extra: { karmaPosts: 980, karmaComentarios: 1400 },
  }),
  perf({
    id: 'rb_estagiario_soc',
    handle: 'estagiario_soc',
    nome: 'estagiario_soc',
    bio: 'primeiro emprego em segurança. aprendendo com alerta falso',
    criadoEm: '2026-02-03T10:00:00-03:00',
    extra: { karmaPosts: 310, karmaComentarios: 520 },
  }),
  perf({
    id: 'rb_pmoura',
    handle: 'pmoura_apura',
    nome: 'pmoura_apura',
    pessoa: 'patricia',
    retrato: 'patricia',
    bio: 'jornalista de tecnologia. fontes protegidas sempre.',
    criadoEm: '2019-09-19T10:00:00-03:00',
    extra: { karmaPosts: 1300, karmaComentarios: 2900, flair: 'Imprensa' },
  }),
];

export const posts: Post[] = [
  // ======================== r/redes ========================
  topico('rb_siri_vps', 'rb_siri_stress', 'r/redes', '2026-09-14T01:40:00-03:00', 'Qual VPS aceita pagamento em cripto e não liga muito pra abuse?', 'é pra um projeto pessoal de "teste de estresse" kkk. preciso de banda boa e que não derrube a conta na primeira reclamação', { curtidas: -4 }),
  com('rb_siri_vps_c1', 'rb_noc_madrugada', 'rb_siri_vps', 'r/redes', '2026-09-14T03:12:00-03:00', 'Nenhuma que preste. Provedor que ignora abuse é provedor que vai cair junto com você. E "teste de estresse" com aspas é a coisa mais suspeita que eu li hoje.', 88),
  topico('rb_siri_roteador', 'rb_siri_stress', 'r/Campinas', '2026-10-30T20:15:00-03:00', 'Melhor internet pra jogar em Barão Geraldo?', 'meu ping tá em 80 com a operadora atual, moro perto da Unicamp. alguém indica fibra boa na região? quero upload alto', { curtidas: 12 }),
  com('rb_siri_roteador_c1', 'rb_pacote_perdido', 'rb_siri_roteador', 'r/Campinas', '2026-10-30T21:02:00-03:00', 'upload alto pra jogar? jogo usa quase nada de upload, amigo. tá jogando o quê, servidor de DDoS? kkkk', 41),

  topico('rb_siri_memcached', 'rb_siri_stress', 'r/redes', '2026-11-27T09:00:00-03:00', 'Amplificação ainda funciona em 2026? Preciso aguentar 300 Gbps na segunda de madrugada', 'galera, dúvida séria. memcached, DNS, NTP: qual protocolo amplifica mais hoje? e ainda tem muito servidor aberto por aí? é pra um "teste de carga" num cliente, precisa segurar uns 300 Gbps na segunda de madrugada. urgente', {
    curtidas: -12,
    extra: { flair: 'Dúvida' },
  }),
  com('rb_siri_memcached_c1', 'rb_pacote_perdido', 'rb_siri_memcached', 'r/redes', '2026-11-27T09:14:00-03:00', '"teste de carga num cliente" de madrugada usando servidor aberto dos OUTROS. o cliente sabe que é cliente?', 412),
  com('rb_siri_memcached_c2', 'rb_noc_madrugada', 'rb_siri_memcached', 'r/redes', '2026-11-27T09:31:00-03:00', 'Teste de carga legítimo se faz com infraestrutura própria ou contratada, com escopo assinado, janela combinada e o provedor do alvo avisado. Amplificação refletida usa servidores de terceiros como arma, então por definição não tem autorização de ninguém. Isso não é teste, é ataque com crachá falso.', 530),
  com('rb_siri_memcached_c3', 'rb_lei_seca', 'rb_siri_memcached', 'r/redes', '2026-11-27T09:48:00-03:00', 'Só para registro: a Lei 12.737/2012 incluiu no Código Penal a invasão de dispositivo (art. 154-A) e passou a punir a interrupção de serviço telemático ou de informação de utilidade pública (art. 266, §1º). Derrubar o serviço de alguém de propósito é crime, e "era teste" sem contrato não é defesa. Se for no Rabisco perguntando, ainda deixa prova.', 690, { extra: {} }),
  com('rb_siri_memcached_c4', 'rb_siri_stress', 'rb_siri_memcached_c3', 'r/redes', '2026-11-27T10:05:00-03:00', 'relaxa tio é tudo autorizado kkk só queria saber se 300 aguenta', -45),
  com('rb_siri_memcached_c5', 'rb_pacote_perdido', 'rb_siri_memcached_c4', 'r/redes', '2026-11-27T10:09:00-03:00', 'autorizado por quem, pelo teu chefe do fórum escondido?', 301),
  com('rb_siri_memcached_c6', 'rb_rafakim', 'rb_siri_memcached', 'r/redes', '2026-11-27T10:40:00-03:00', 'Mods, isso é pedido de ajuda para DDoS. Reportado. E u/siri_stress, uma dica de graça: conta de 2025, post em r/Campinas sobre Barão Geraldo, horário de postagem sempre de madrugada. Se eu vi em dois minutos, imagina quem procura de verdade.', 820),
  com('rb_siri_memcached_c7', 'rb_estagiario_soc', 'rb_siri_memcached', 'r/redes', '2026-11-27T11:20:00-03:00', 'segunda de madrugada... não é o horário daquele anúncio do Maré Baixa contra a MegaLar? só comentando', 260),

  topico('rb_redes_ping', 'rb_pacote_perdido', 'r/redes', '2026-11-25T19:40:00-03:00', 'Por que meu ping vai a 300 todo dia às 19h?', 'resolvi: era meu sogro assistindo novela em 4K no quarto. a QoS agora tem uma regra chamada "sogro".', { curtidas: 2210 }),
  com('rb_redes_ping_c1', 'rb_noc_madrugada', 'rb_redes_ping', 'r/redes', '2026-11-25T20:10:00-03:00', 'melhor documentação de regra de QoS que eu já vi na vida', 980),

  // ======================== r/Fortaleza ========================
  topico('rb_fortaleza_caranguejo', 'rb_cearense', 'r/Fortaleza', '2026-11-22T12:00:00-03:00', 'Onde comer caranguejo na quinta sem pegar fila de 2 horas?', 'cansei da Praia do Futuro lotada. aceito indicação de barraca raiz, de preferência com cerveja gelada de verdade.', { curtidas: 340 }),
  com('rb_fortaleza_caranguejo_c1', 'rb_fortal_raiz', 'rb_fortaleza_caranguejo', 'r/Fortaleza', '2026-11-22T12:30:00-03:00', 'vai cedo, 17h. depois das 19h só com reza', 120),

  topico('rb_fortaleza_kraken', 'rb_fortal_raiz', 'r/Fortaleza', '2026-11-27T14:00:00-03:00', 'O tal hacker "Kraken" que vai derrubar a MegaLar é o streamer daqui?', 'tá todo mundo no Piu dizendo que é o Kraken_CE, aquele streamer. o anúncio no fórum manda "salve pro pessoal de Fortaleza" e usa até "arretado". mesmo nome, mesmo bicho. alguém conhece o cara?', {
    curtidas: 188,
    extra: { flair: 'Discussão' },
  }),
  com('rb_fortaleza_kraken_c1', 'rb_tati_mod', 'rb_fortaleza_kraken', 'r/Fortaleza', '2026-11-27T14:12:00-03:00', 'eu modero as lives dele. ele tava EM LIVE das 21h do dia 26 até 1h30 do dia 27, com 4,2 mil pessoas assistindo. o anúncio saiu 22h40. tem o histórico de lives no perfil: tiktaque.exemplo/@kraken_ce/lives', 1240),
  com('rb_fortaleza_kraken_c2', 'rb_fortal_raiz', 'rb_fortaleza_kraken_c1', 'r/Fortaleza', '2026-11-27T14:20:00-03:00', 'mas live pode ser gravada e passada como se fosse ao vivo, né?', 34),
  com('rb_fortaleza_kraken_c3', 'rb_tati_mod', 'rb_fortaleza_kraken_c2', 'r/Fortaleza', '2026-11-27T14:26:00-03:00', 'ele respondeu o chat em tempo real a noite toda, inclusive gente comentando a hora. às 22h41 o chat inteiro tava zoando ele por ter morrido na escada. gravado não responde pergunta nova.', 870),
  com('rb_fortaleza_kraken_c4', 'rb_cearense', 'rb_fortaleza_kraken', 'r/Fortaleza', '2026-11-27T14:45:00-03:00', 'e outra: aquele "arretado" do anúncio tá usado todo torto. ninguém daqui escreve daquele jeito. é gente de fora fazendo sotaque de novela pra jogar a culpa pra cá', 1530),
  com('rb_fortaleza_kraken_c5', 'rb_noc_madrugada', 'rb_fortaleza_kraken', 'r/Fortaleza', '2026-11-27T15:10:00-03:00', 'De fora, mas trabalhando com isso: o perfil do Kraken_CE no TikTaque foi criado em fevereiro de 2024. Nick de fórum criminoso costuma ter história bem mais antiga. Nome parecido é a pista mais barata que existe, e às vezes é colocada de propósito.', 940),
  com('rb_fortaleza_kraken_c6', 'rb_fortal_raiz', 'rb_fortaleza_kraken', 'r/Fortaleza', '2026-11-28T10:30:00-03:00', 'edit: vi o vídeo dele chorando. foi mal, galera. apaguei os comentários no Piu. a internet às vezes é um tribunal sem advogado', 610),

  // ======================== r/MegaLar ========================
  topico('rb_mgl_promocao', 'rb_ex_mgl_ti', 'r/MegaLar', '2026-11-04T21:00:00-03:00', 'Promoveram alguém de fora pra coordenar a infra', 'ainda tenho amigos lá dentro. o cara que segura a infra há 6 anos, que sabe onde está cada cabo, ficou de fora da promoção. trouxeram um coordenador de consultoria. o clima tá péssimo.', { curtidas: 96 }),
  com('rb_mgl_promocao_c1', 'rb_debinha_rh', 'rb_mgl_promocao', 'r/MegaLar', '2026-11-04T21:40:00-03:00', 'não posso falar nada (literalmente, tem cláusula), mas eu redigi o comunicado e queria sumir', 140),
  com('rb_mgl_promocao_c2', 'rb_noc_madrugada', 'rb_mgl_promocao', 'r/MegaLar', '2026-11-04T22:15:00-03:00', 'empresa que não reconhece quem segura a casa e depois reclama de "risco interno". gestão de pessoas também é controle de segurança.', 210),

  topico('rb_mgl_escala', 'rb_caixa_osasco', 'r/MegaLar', '2026-11-10T12:30:00-03:00', 'Escala da Black Friday saiu: 12h por dia e "banco de horas"', 'alguém mais? minha loja vai ficar aberta das 6h às 23h e a gente revezando. banco de horas que nunca vira folga.', { curtidas: 211 }),
  com('rb_mgl_escala_c1', 'rb_debinha_rh', 'rb_mgl_escala', 'r/MegaLar', '2026-11-10T13:05:00-03:00', 'do RH: não fui eu que fiz a escala, juro. eu só mando o e-mail com emoji de foguete porque me obrigam 🚀', 330),

  topico('rb_mgl_desabafo', 'rb_debinha_rh', 'r/MegaLar', '2026-11-24T20:10:00-03:00', 'Desabafo de quem é do RH', 'quarto ano no RH e sinto que a empresa só lembra da gente na hora de demitir e de mandar comunicado. nem acesso ao sistema de ponto direito eu tenho, preciso pedir pra TI toda vez. alguém mais cansado?', { curtidas: 77 }),
  com('rb_mgl_desabafo_c1', 'rb_caixa_osasco', 'rb_mgl_desabafo', 'r/MegaLar', '2026-11-24T20:40:00-03:00', 'força. RH também é peão, só que com crachá diferente', 65),

  topico('rb_mgl_caixa', 'rb_caixa_osasco', 'r/MegaLar', '2026-11-27T16:00:00-03:00', 'Sistema do caixa caiu 4 vezes hoje', 'gerente diz que é volume da Black Friday. eu digo que é castigo. fila até o corredor de tintas.', { curtidas: 150 }),

  topico('rb_mgl_vpn', 'rb_ex_mgl_ti', 'r/MegaLar', '2026-11-28T11:00:00-03:00', 'Ex-TI aqui, lendo sobre o tal Maré Baixa e lembrando de uma coisa', 'quando eu saí tinha uma VPN velha, de 2019, que ninguém desligava porque "o backup depende dela". tinha até conta de serviço que não aceitava segundo fator porque o equipamento era antigo demais. espero de coração que tenham desligado.', { curtidas: 402 }),
  com('rb_mgl_vpn_c1', 'rb_noc_madrugada', 'rb_mgl_vpn', 'r/MegaLar', '2026-11-28T11:30:00-03:00', '"o backup depende dela" é a frase que mais mantém serviço esquecido vivo no Brasil. junto com "não mexe que funciona".', 290),
  com('rb_mgl_vpn_c2', 'rb_pmoura', 'rb_mgl_vpn', 'r/MegaLar', '2026-11-28T12:05:00-03:00', 'Jornalista aqui. Se quiser conversar em off sobre isso, a DM está aberta. Fonte protegida, sempre.', 44),

  // ======================== r/segurancainformacao ========================
  topico('rb_seg_farmacia', 'rb_rafakim', 'r/segurancainformacao', '2026-08-25T19:00:00-03:00', 'Farmácia Bom Preço: o que dá pra tirar da nota do Maré Baixa', 'Nota em PT-BR, carteira de resgate publicada no próprio site de vazamento, negociação em inglês ruim. Grupo novo ou rebatizado? Mais importante: se a carteira está pública, o dinheiro também está. Blockchain é diário de bordo.', {
    curtidas: 640,
    extra: { flair: 'CTI' },
  }),
  com('rb_seg_farmacia_c1', 'rb_estagiario_soc', 'rb_seg_farmacia', 'r/segurancainformacao', '2026-08-25T19:40:00-03:00', 'então dá pra seguir o resgate pela blockchain até alguém errar?', 120),
  com('rb_seg_farmacia_c2', 'rb_rafakim', 'rb_seg_farmacia_c1', 'r/segurancainformacao', '2026-08-25T20:02:00-03:00', 'Dá pra seguir. Alguém errar é questão de tempo e de ganância. O erro clássico é misturar dinheiro do crime com carteira de uso pessoal.', 380),

  topico('rb_seg_estagio', 'rb_estagiario_soc', 'r/segurancainformacao', '2026-11-15T18:00:00-03:00', 'É normal ter 4 mil alertas por dia e ninguém olhar?', 'primeiro mês de estágio em SOC. o SIEM grita o dia inteiro e a orientação é "ignora os amarelos".', { curtidas: 520 }),
  com('rb_seg_estagio_c1', 'rb_noc_madrugada', 'rb_seg_estagio', 'r/segurancainformacao', '2026-11-15T18:30:00-03:00', 'normal é. certo não é. regra que ninguém olha é ruído, e ruído é onde ataque se esconde. vira o estagiário que ajusta regra e você vira insubstituível.', 610),

  topico('rb_seg_mare', 'rb_estagiario_soc', 'r/segurancainformacao', '2026-11-27T07:30:00-03:00', 'Megathread: Maré Baixa x MegaLar. O que se sabe?', 'Resumo do que é público até agora:\n1. anúncio no fórum .onion Porão, usuário Kraken, prazo segunda 3h\n2. site de vazamento com contagem regressiva\n3. internet já "descobriu" que é um streamer cearense (spoiler: provavelmente não)\nPosta aqui o que tiver de fonte, com fonte.', {
    curtidas: 1340,
    fixado: true,
    extra: { flair: 'Megathread' },
  }),
  com('rb_seg_mare_c1', 'rb_rafakim', 'rb_seg_mare', 'r/segurancainformacao', '2026-11-27T09:45:00-03:00', 'IoCs que publiquei (TLP:CLEAR): onion do site de vazamento, hash do loader e IP do C2. Thread no Piu: piu.exemplo/rafakim_sec/status/piu_rafa_ioc', 920),
  com('rb_seg_mare_c2', 'rb_noc_madrugada', 'rb_seg_mare', 'r/segurancainformacao', '2026-11-27T10:00:00-03:00', 'atribuição por apelido é coisa de grupo de família no ZapZap. quem já viu false flag sabe: o atacante escolhe o nome exatamente pra você seguir a pista errada.', 760),
  com('rb_seg_mare_c3', 'rb_lei_seca', 'rb_seg_mare', 'r/segurancainformacao', '2026-11-27T10:30:00-03:00', 'Lembrete: se o grupo publicar dados, não baixe "só pra ver" e muito menos redistribua. Tratar dado pessoal vazado também tem consequência pela LGPD, e expor terceiro pode gerar responsabilidade civil e penal. Analise o fato, não o espólio.', 540),
  com('rb_seg_mare_c4', 'rb_pmoura', 'rb_seg_mare', 'r/segurancainformacao', '2026-11-27T11:00:00-03:00', 'Jornalista aqui. Alguém da MegaLar quer falar em off? Estou cobrindo desde a madrugada. Fonte protegida.', 88),
  com('rb_seg_mare_c5', 'rb_pacote_perdido', 'rb_seg_mare', 'r/segurancainformacao', '2026-11-27T12:15:00-03:00', 'contagem regressiva em site de vazamento é o melhor marketing de consultoria de resposta a incidente que eu já vi. alguém vai faturar com esse medo, guardem o que eu disse', 1120),
  com('rb_seg_mare_c6', 'rb_estagiario_soc', 'rb_seg_mare_c5', 'r/segurancainformacao', '2026-11-27T12:40:00-03:00', 'já tem CISO no Piu falando "eu avisei" e linkando a própria consultoria kkkk', 640),
  com('rb_seg_mare_c7', 'rb_rafakim', 'rb_seg_mare', 'r/segurancainformacao', '2026-11-28T15:00:00-03:00', 'Atualização: pelo histórico de vítimas, TTPs prováveis T1133 e T1078 na entrada (serviço remoto exposto + conta válida). Quem tem VPN legada por aí, revisa hoje. E alguém aí lembre de olhar quem lucra com cada hipótese, não só quem ataca.', 700),
];
