// Fatos do caso Maré Baixa. Regra da casa: fato é OBSERVAÇÃO com fonte, nunca conclusão.
// Quem liga os pontos (e responde no relatório) é o jogador.
import type { Fato, FerramentaId, Pessoa } from '../../motor/tipos';

export const pessoas: Pessoa[] = [
  { id: 'thiago', nome: 'Thiago Bastos Lemes', retrato: 'thiago', resumo: '27 anos, Joinville/SC, desenvolvedor freelancer.' },
  { id: 'jessica', nome: 'Jéssica Amaral', retrato: 'jessica', resumo: '26 anos, doceira em Joinville.' },
  { id: 'sueli', nome: 'Sueli Bastos Lemes', retrato: 'sueli', resumo: '59 anos, Joinville. Ativa no Rostolivro.' },
  { id: 'luana', nome: 'Luana Ribeiro', retrato: 'luana', resumo: '27 anos, Joinville.' },
  { id: 'chico', nome: 'Francisco "Chico" Holanda', retrato: 'chico', resumo: '22 anos, streamer em Fortaleza.' },
  { id: 'tati', nome: 'Tatiane Gomes', retrato: 'tati', resumo: '24 anos, moderadora das lives do Chico.' },
  { id: 'wellington', nome: 'Wellington Saraiva', retrato: 'wellington', resumo: '41 anos, analista de infraestrutura da MegaLar, Osasco/SP.' },
  { id: 'priscila', nome: 'Priscila Ota', retrato: 'priscila', resumo: '38 anos, Osasco/SP.' },
  { id: 'jorge', nome: 'Jorge Pereira', retrato: 'jorge', resumo: '70 anos. Comenta tudo.' },
  { id: 'otavio', nome: 'Otávio Prado Reis', retrato: 'otavio', resumo: '52 anos, CISO da MegaLar. Palestrante.' },
  { id: 'debora', nome: 'Débora Nunes', retrato: 'debora', resumo: '35 anos, RH da MegaLar.' },
  { id: 'marcos', nome: 'Marcos Dib', retrato: 'marcos', resumo: '44 anos, gerente de loja da MegaLar.' },
  { id: 'nelson', nome: 'Nelson Uchôa', retrato: 'nelson', resumo: '45 anos, coordenador do SOC da MegaLar.' },
  { id: 'kaique', nome: 'Kaique Moraes', retrato: 'kaique', resumo: '20 anos, Campinas/SP.' },
  { id: 'patricia', nome: 'Patrícia Moura', retrato: 'patricia', resumo: '39 anos, jornalista de tecnologia.' },
  { id: 'fernando', nome: 'Fernando Lacerda', retrato: 'fernando', resumo: '33 anos, influenciador de tecnologia.' },
  { id: 'rafa', nome: 'Rafael Kim', retrato: 'rafa', resumo: '30 anos, pesquisador de segurança.' },
];

const v = (alvo: string) => ({ tipo: 'ver', alvo }) as const;
const f = (ferramenta: FerramentaId, consulta: string) => ({ tipo: 'ferramenta', ferramenta, consulta }) as const;
const fato = (id: string) => ({ tipo: 'fato', fato: id }) as const;

export const fatos: Fato[] = [
  // ---------- o anúncio e o operador ----------
  {
    id: 'F01', titulo: 'O anúncio no Porão', fonte: 'C', credibilidade: 3,
    texto: 'Kraken anunciou no Porão que o Maré Baixa vai cifrar e derrubar a MegaLar às 03:00 de 30/11. O post tem uma frase de efeito, um endereço .onion e um "salve pro pessoal de Fortaleza".',
    gatilho: v('po_anuncio'), liga: ['po_kraken', 's_onion_vaz'],
    comentario: 'Criminoso que anuncia data e hora está fazendo marketing. Marketing também mente.',
  },
  {
    id: 'F02', titulo: 'Assinatura antiga', fonte: 'C', credibilidade: 3,
    texto: 'Em 2021 o Kraken vendia cheat no Porão e assinava os posts com um convite de servidor do Discórdia.',
    gatilho: v('po_kraken_2021'), liga: ['po_kraken', 's_convite_peixeboi'],
  },
  {
    id: 'F03', titulo: 'Print no servidor de cheat', fonte: 'C', credibilidade: 3,
    texto: 'No servidor Peixe Boi Cheats, o membro tlemes (cargo dev) postou um print de terminal com usuário e máquina visíveis no prompt.',
    gatilho: v('dc_tlemes_print'), liga: ['dc_tlemes', 's_tbastos'],
  },
  {
    id: 'F04', titulo: 'Um repositório público', fonte: 'B', credibilidade: 3,
    texto: 'O usuário tblemes do CódigoHub mantém o repositório rede-de-arrasto, com README e endereço de doação em bitcoin.',
    gatilho: v('gh_tblemes'), liga: ['gh_tblemes', 's_carteira_cafe'],
  },
  {
    id: 'F05', titulo: 'E-mail de autor num commit', fonte: 'A', credibilidade: 2,
    texto: 'O commit 9f3c2a1 do rede-de-arrasto saiu com o autor "Thiago L <thiago.lemes.dev@correio.exemplo>". Os outros commits usam e-mail oculto.',
    gatilho: v('gh_commit_email'), liga: ['gh_tblemes', 's_email_thiago'],
  },
  {
    id: 'F06', titulo: 'ForumGamer 2019', fonte: 'B', credibilidade: 3,
    texto: 'Na base vazada do ForumGamer (2019), thiago.lemes.dev@correio.exemplo aparece cadastrado como kr4k3n_br, com IP de cadastro 203.0.113.41 (geolocalização: Joinville/SC).',
    gatilho: { tipo: 'algum', de: [f('vazamentos', 'thiago.lemes.dev@correio.exemplo'), f('vazamentos', 'kr4k3n_br')] },
    liga: ['s_email_thiago', 's_kr4k3n', 's_joinville'],
    comentario: 'Base vazada é fonte suja: orienta, não prova sozinha. Registre a base legal.',
  },
  {
    id: 'F07', titulo: 'Histórico de nicks', fonte: 'B', credibilidade: 2,
    texto: 'O perfil do Kraken no Porão lista um nick anterior: kr4k3n_br.',
    gatilho: v('po_kraken'), liga: ['po_kraken', 's_kr4k3n'],
  },
  {
    id: 'F08', titulo: 'Foto com GPS', fonte: 'B', credibilidade: 2,
    texto: 'Uma foto de setup postada por @thi.lemes manteve o EXIF: Pixel 7, 30/10/2026 22:45, GPS -26.3045, -48.8487 (Joinville/SC).',
    gatilho: f('exif', 'IMG_20261030_224512.jpg'), liga: ['fg_thi_lemes', 's_joinville'],
  },
  {
    id: 'F09', titulo: 'Post de família', fonte: 'B', credibilidade: 3,
    texto: 'Sueli Bastos Lemes conta no Rostolivro que o filho, Thiago Bastos Lemes, trabalha de casa "com segurança de computador" em Joinville e comprou carro à vista.',
    gatilho: v('rl_sueli_orgulho'), liga: ['rl_sueli', 'thiago', 's_nome_thiago'], revelaPessoa: 'thiago',
  },
  {
    id: 'F10', titulo: 'Fluxo entre carteiras', fonte: 'A', credibilidade: 2,
    texto: 'A carteira de resgate publicada pelo Maré Baixa enviou 0,3 BTC, em 2026-08, para o endereço bc1qcafem6xgf8jgdyatwjudas3sqw9qe90h32s3er.',
    gatilho: { tipo: 'algum', de: [f('blockchain', 'bc1qmar3ez4aec09e2elvv7h9yyuey6l4t3yql5sad'), f('blockchain', 'bc1qcafem6xgf8jgdyatwjudas3sqw9qe90h32s3er')] },
    liga: ['s_carteira_resgate', 's_carteira_cafe'],
  },
  {
    id: 'F11', titulo: 'Marcação em foto', fonte: 'C', credibilidade: 3,
    texto: 'Jéssica Amaral marca @thi.lemes numa foto de casal na Oktoberfest de Blumenau, e aparece um rapaz no PC ao fundo de um vídeo dela.',
    gatilho: { tipo: 'algum', de: [v('fg_jessica_oktober'), v('tt_jessica_bolo')] }, liga: ['fg_jessica', 'fg_thi_lemes', 'jessica'], revelaPessoa: 'jessica',
  },
  {
    id: 'F13', titulo: 'Post apagado', fonte: 'B', credibilidade: 3,
    texto: 'Em 20/11 @tblemes escreveu no Piu "semana que vem vai ser histórica kkkkj 🌊". O post não está mais no ar.',
    gatilho: { tipo: 'algum', de: [v('piu_tblemes_historica'), f('wayback', 'piu.exemplo/tblemes')] },
    liga: ['piu_tblemes', 's_tblemes'],
  },

  // ---------- o streamer ----------
  {
    id: 'F20', titulo: 'Histórico de lives', fonte: 'A', credibilidade: 2, revelaPessoa: 'chico',
    texto: 'O TikTaque registra live de Kraken_CE de 26/11 21:00 a 27/11 01:30, pico de 4,2 mil espectadores.',
    gatilho: v('tt_chico_live_2611'), liga: ['chico', 'tt_kraken_ce'],
  },
  {
    id: 'F21', titulo: 'Estilo de escrita', fonte: 'C', credibilidade: 4,
    texto: 'O anúncio mistura "arretada" e um salve para Fortaleza com "pq msm" e "kkkkj". As mesmas abreviações aparecem em outras contas que você leu.',
    gatilho: { tipo: 'todos', de: [fato('F01'), { tipo: 'algum', de: [v('dc_tlemes_print'), v('piu_tblemes')] }] },
    liga: ['po_kraken'],
  },
  {
    id: 'F22', titulo: 'Datas de criação', fonte: 'B', credibilidade: 2,
    texto: 'Kraken_CE existe no TikTaque desde fevereiro de 2024. kr4k3n_br aparece numa base de 2019.',
    gatilho: { tipo: 'todos', de: [fato('F06'), { tipo: 'algum', de: [v('tt_kraken_ce'), v('piu_kraken_ce')] }] },
    liga: ['s_kraken_ce', 's_kr4k3n'],
  },

  // ---------- acesso e MegaLar ----------
  {
    id: 'F30', titulo: 'Acesso à venda', fonte: 'C', credibilidade: 3,
    texto: '0xBalcão anunciou em 12/11 acesso a "varejo BR, 1.200 lojas, faturamento 4 bi" via VPN SSL com conta de serviço sem MFA. Marcado como vendido em 16/11.',
    gatilho: v('me_balcao_varejo'), liga: ['me_balcao', 's_megalar'],
  },
  {
    id: 'F31', titulo: 'Metadados do print', fonte: 'A', credibilidade: 2,
    texto: 'O print do anúncio do 0xBalcão traz no EXIF: Software Greenshot, Artist wsaraiva, computador MGL-INFRA-07.',
    gatilho: f('exif', 'print_painel_vpn.png'), liga: ['me_balcao', 's_wsaraiva', 's_host'],
  },
  {
    id: 'F32', titulo: 'Certificados da MegaLar', fonte: 'A', credibilidade: 1,
    texto: 'A transparência de certificados lista, entre os nomes da MegaLar, vpn-old.megalar.exemplo, com certificados desde 2019 e renovação até este ano.',
    gatilho: f('certs', 'megalar.exemplo'), liga: ['s_vpnold', 's_megalar'],
  },
  {
    id: 'F33', titulo: 'DNS passivo', fonte: 'A', credibilidade: 1,
    texto: 'vpn-old.megalar.exemplo resolve para 198.51.100.23, visto pela última vez ontem.',
    gatilho: { tipo: 'algum', de: [f('dns', 'vpn-old.megalar.exemplo'), f('dns', '198.51.100.23')] }, liga: ['s_vpnold', 's_ip_vpnold'],
  },
  {
    id: 'F34', titulo: 'Conversa da infra', fonte: 'A', credibilidade: 2,
    texto: 'No grupo Infra MegaLar, em 14/10, Wellington diz que a svc_vpn_backup fica sem MFA porque o appliance antigo não suporta. Em 05/11, sobre desligar a vpn-old: "semana que vem".',
    gatilho: { tipo: 'algum', de: [v('zz_wel_mfa'), v('zz_wel_semana_que_vem')] }, liga: ['zz_wellington', 's_svc', 's_vpnold'],
  },
  {
    id: 'F36', titulo: 'Novembro do Wellington', fonte: 'B', credibilidade: 3, revelaPessoa: 'wellington',
    texto: 'Em 03/11 Wellington reclama no ConectaIn de falta de reconhecimento. Em 18/11 posta no Fotogrã uma moto zero.',
    gatilho: { tipo: 'todos', de: [v('fg_wel_moto'), v('cin_wel_reconhecimento')] }, liga: ['wellington', 'fg_wel_saraiva', 'cin_wellington'],
  },
  {
    id: 'F37', titulo: 'Saque na exchange', fonte: 'A', credibilidade: 2,
    texto: 'A carteira citada no anúncio do 0xBalcão pagou 0,4 BTC em 16/11 a um endereço que sacou na CambioFácil em 17/11. Rótulo KYC da exchange: "W. S******, Osasco/SP".',
    gatilho: { tipo: 'algum', de: [f('blockchain', 'bc1q787v0l69ds2x2hq3wq2nszlelrgpcgyda6gyaj'), f('blockchain', 'bc1qkzpkdz75ezmzmw23agys8r9pxffcfs9tqgqh3x')] },
    liga: ['s_carteira_balcao', 's_carteira_insider', 's_cambiofacil'],
  },
  {
    id: 'F39', titulo: 'Débora no ConectaIn', fonte: 'B', credibilidade: 2, revelaPessoa: 'debora',
    texto: 'Débora Nunes, que reclama da MegaLar no Piu, é analista de RH no ConectaIn.',
    gatilho: { tipo: 'todos', de: [v('piu_debora_desabafo'), v('cin_debora')] }, liga: ['debora', 'piu_debora', 'cin_debora'],
  },
  {
    id: 'F40', titulo: 'Pagamento de 16/11', fonte: 'A', credibilidade: 2,
    texto: 'Um endereço que recebeu 2,8 BTC da carteira de resgate pagou 2,5 BTC à carteira do 0xBalcão em 16/11.',
    gatilho: f('blockchain', 'bc1q38gcs3cawnsskw307ku7g376yrwz8z4euyk4yu'), liga: ['s_carteira_op', 's_carteira_balcao', 's_carteira_resgate'],
  },
  {
    id: 'F41', titulo: 'Canal do 0xBalcão', fonte: 'C', credibilidade: 3,
    texto: 'No canal do Telegrama do 0xBalcão, em 16/11: "VENDIDO varejo BR pro pessoal da maré 🌊".',
    gatilho: v('tg_balcao_vendido'), liga: ['tg_balcaoacessos', 's_balcao'],
  },

  // ---------- grupo ----------
  {
    id: 'F50', titulo: 'Pergunta no Rabisco', fonte: 'C', credibilidade: 4,
    texto: 'u/siri_stress pergunta no Rabisco como "aguentar 300 Gbps na segunda de madrugada".',
    gatilho: v('rb_siri_memcached'), liga: ['rb_siri_stress', 's_siri'],
  },
  {
    id: 'F51', titulo: 'Análise de loader', fonte: 'B', credibilidade: 3,
    texto: 'Uma análise publicada no Colar descreve um loader (SHA-256 cfd9c949...) com C2 em 203.0.113.66.',
    gatilho: { tipo: 'algum', de: [v('cl_loader'), f('hash', 'cfd9c949536fb2720203230dd67480393d7ff587dff789e15d65100861c6f644')] },
    liga: ['s_hash_loader', 's_ip_c2'],
  },

  // ---------- Escudo Prado ----------
  {
    id: 'F60', titulo: 'Post de 10/11', fonte: 'C', credibilidade: 5,
    texto: 'Em 10/11, Otávio Prado Reis publicou no ConectaIn uma previsão de ataque de ransomware ao varejo na semana da Cyber Monday.',
    gatilho: v('cin_otavio_previsao'), liga: ['cin_otavio'],
  },
  {
    id: 'F61', titulo: 'Certificado do site de imprensa', fonte: 'A', credibilidade: 2,
    texto: 'O certificado TLS de marebaixa-imprensa.exemplo lista também painel.escudoprado.exemplo.',
    gatilho: f('certs', 'marebaixa-imprensa.exemplo'), liga: ['s_imprensa', 's_painel'],
  },
  {
    id: 'F62', titulo: 'WHOIS da Escudo Prado', fonte: 'A', credibilidade: 2, revelaPessoa: 'otavio',
    texto: 'escudoprado.exemplo está registrado em nome de Otávio Prado Reis, sem proteção de privacidade.',
    gatilho: f('whois', 'escudoprado.exemplo'), liga: ['s_escudo', 'otavio'],
  },
  {
    id: 'F63', titulo: 'Pagamento de 14/11', fonte: 'A', credibilidade: 2,
    texto: 'Em 14/11 uma carteira com saque na CambioFácil (KYC "O. P**** R***, São Paulo/SP") enviou 1,0 BTC ao mesmo endereço que pagou o 0xBalcão. OP_RETURN: "adiantamento".',
    gatilho: f('blockchain', 'bc1q0ar6d06vskl26k5vtpyzhg9z6m4f8fw9wg7l38'),
    liga: ['s_carteira_otavio', 's_carteira_op'],
  },
];
