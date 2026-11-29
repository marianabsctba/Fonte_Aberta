// Fatos do caso Maré Baixa: o que o jogador descobre e o que liga no quadro.
import type { Fato, FerramentaId, Pessoa } from '../../motor/tipos';

export const pessoas: Pessoa[] = [
  { id: 'thiago', nome: 'Thiago Bastos Lemes', retrato: 'thiago', resumo: '27 anos, Joinville/SC, desenvolvedor freelancer. Escreve "pq msm" e "kkkkj".' },
  { id: 'chico', nome: 'Francisco "Chico" Holanda', retrato: 'chico', resumo: '22 anos, streamer em Fortaleza. Nick Kraken_CE desde 2024.' },
  { id: 'wellington', nome: 'Wellington Saraiva', retrato: 'wellington', resumo: '41 anos, analista de infraestrutura da MegaLar há 6 anos, Osasco/SP.' },
  { id: 'otavio', nome: 'Otávio Prado Reis', retrato: 'otavio', resumo: '52 anos, CISO da MegaLar e fundador da Escudo Prado Consultoria.' },
  { id: 'debora', nome: 'Débora Nunes', retrato: 'debora', resumo: '35 anos, analista de RH da MegaLar. Reclama muito, acessa pouco.' },
  { id: 'kaique', nome: 'Kaique Moraes', retrato: 'kaique', resumo: '20 anos, Campinas. Pergunta sobre botnet em fórum público.' },
  { id: 'balcao', nome: '0xBalcão', resumo: 'Corretor de acesso inicial (IAB) no mercado Balcão. Sem rosto, com muita avaliação positiva.' },
];

const v = (alvo: string) => ({ tipo: 'ver', alvo }) as const;
const f = (ferramenta: FerramentaId, consulta: string) => ({ tipo: 'ferramenta', ferramenta, consulta }) as const;
const fato = (id: string) => ({ tipo: 'fato', fato: id }) as const;

export const fatos: Fato[] = [
  // ---------- operador ----------
  {
    id: 'F01', titulo: 'O anúncio no Porão', fonte: 'C', credibilidade: 3,
    texto: 'Kraken anunciou no Porão que o Maré Baixa vai cifrar e derrubar a MegaLar às 03:00 de 30/11. O post traz o bordão "maré baixa, peixe na rede" e um "salve pro pessoal de Fortaleza".',
    gatilho: v('po_anuncio'), liga: ['po_kraken', 's_onion_vaz'],
    comentario: 'Criminoso que anuncia data e hora é marketing, não ameaça. Mas marketing que costuma entregar. Anota tudo.',
  },
  {
    id: 'F02', titulo: 'A assinatura de 2021', fonte: 'C', credibilidade: 2,
    texto: 'Em 2021 o Kraken vendia cheat no Porão e assinava os posts com o convite discordia.exemplo/convite/peixeboi. Ninguém revoga convite.',
    gatilho: v('po_kraken_2021'), liga: ['po_kraken', 's_convite_peixeboi'],
    comentario: 'Assinatura de fórum é tatuagem: dá vergonha depois, mas não sai.',
  },
  {
    id: 'F03', titulo: 'O print no Peixe Boi', fonte: 'B', credibilidade: 2,
    texto: 'No servidor Peixe Boi Cheats, o membro tlemes (cargo dev) postou print de terminal com o prompt tbastos@arrasto:~/rede_de_arrasto$.',
    gatilho: v('dc_tlemes_print'), liga: ['dc_tlemes', 's_tbastos', 's_repo'],
    comentario: 'O prompt do shell é a placa do carro do dev. Ele estacionou na frente da delegacia.',
  },
  {
    id: 'F04', titulo: 'O repositório rede-de-arrasto', fonte: 'B', credibilidade: 2,
    texto: 'O usuário tblemes do CódigoHub mantém o repo rede-de-arrasto. O README usa o mesmo bordão do anúncio e pede café na carteira bc1qcafe...',
    gatilho: v('gh_tblemes'), liga: ['gh_tblemes', 's_bordao', 's_carteira_cafe'],
  },
  {
    id: 'F05', titulo: 'O e-mail no commit', fonte: 'A', credibilidade: 2,
    texto: 'O commit 9f3c2a1 do rede-de-arrasto foi assinado por Thiago L <thiago.lemes.dev@correio.exemplo>. O git não esquece o que o user.email lembra.',
    gatilho: v('gh_commit_email'), liga: ['gh_tblemes', 's_email_thiago'],
    comentario: 'git config user.email: o campo de formulário mais confessional da história da computação.',
  },
  {
    id: 'F06', titulo: 'ForumGamer 2019', fonte: 'B', credibilidade: 2,
    texto: 'Na base vazada do ForumGamer (2019), thiago.lemes.dev@correio.exemplo está cadastrado como kr4k3n_br, com IP de cadastro 203.0.113.41 geolocalizado em Joinville/SC.',
    gatilho: { tipo: 'algum', de: [f('vazamentos', 'thiago.lemes.dev@correio.exemplo'), f('vazamentos', 'kr4k3n_br')] },
    liga: ['s_email_thiago', 's_kr4k3n', 's_joinville'],
    comentario: 'Base vazada é fonte suja: use para orientar, confirme por outro caminho e registre a base legal. O Hélio vai perguntar.',
  },
  {
    id: 'F07', titulo: 'kr4k3n_br virou Kraken', fonte: 'B', credibilidade: 2,
    texto: 'O perfil do Kraken no Porão lista o nick antigo kr4k3n_br. O mesmo nick do ForumGamer.',
    gatilho: { tipo: 'todos', de: [v('po_kraken'), fato('F06')] }, liga: ['po_kraken', 's_kr4k3n'],
  },
  {
    id: 'F08', titulo: 'O setup em Joinville', fonte: 'B', credibilidade: 2,
    texto: 'A foto do setup de @thi.lemes tem adesivo de polvo no monitor e o Discórdia aberto. O EXIF manteve o GPS: -26.3045, -48.8487, Joinville/SC.',
    gatilho: f('exif', 'IMG_20261030_224512.jpg'), liga: ['fg_thi_lemes', 's_joinville'],
    comentario: 'A rede tirou o EXIF das outras fotos. Essa ele mandou como arquivo. Preguiça é o melhor informante.',
  },
  {
    id: 'F09', titulo: 'Mãe orgulhosa', fonte: 'B', credibilidade: 3,
    texto: 'Sueli Bastos Lemes conta no Rostolivro que o filho, Thiago Bastos Lemes, trabalha de casa com "segurança de computador" em Joinville e comprou carro à vista.',
    gatilho: v('rl_sueli_orgulho'), liga: ['rl_sueli', 's_nome_thiago'],
    comentario: 'Nenhuma OPSEC sobrevive a uma mãe com Rostolivro.',
  },
  {
    id: 'F10', titulo: 'O café pago com resgate', fonte: 'A', credibilidade: 1,
    texto: 'A carteira de resgate do Maré Baixa mandou 0,3 BTC para a carteira de "me pague um café" do README do tblemes. Blockchain é público e eterno.',
    gatilho: { tipo: 'algum', de: [f('blockchain', 'bc1qmar3ez4aec09e2elvv7h9yyuey6l4t3yql5sad'), f('blockchain', 'bc1qcafem6xgf8jgdyatwjudas3sqw9qe90h32s3er')] },
    liga: ['s_carteira_resgate', 's_carteira_cafe'],
    comentario: 'Pagar o próprio cafezinho com dinheiro de extorsão. É o tipo de erro que vira slide em palestra.',
  },
  {
    id: 'F11', titulo: 'O namorado da doceira', fonte: 'C', credibilidade: 2,
    texto: 'Jéssica Amaral marca @thi.lemes como "meu dev favorito" na Oktoberfest de Blumenau. No vídeo do bolo, ao fundo, ele aparece no PC com o adesivo de polvo.',
    gatilho: { tipo: 'algum', de: [v('fg_jessica_oktober'), v('tt_jessica_bolo')] }, liga: ['fg_jessica', 'fg_thi_lemes'],
  },
  {
    id: 'F12', titulo: 'Thiago é o Kraken', fonte: 'B', credibilidade: 2, revelaPessoa: 'thiago',
    texto: 'O bordão, o repo, o e-mail, o nick antigo e a carteira convergem: o Kraken do Porão é Thiago Bastos Lemes, de Joinville. Fontes independentes, mesma pessoa.',
    gatilho: {
      tipo: 'todos', de: [
        { tipo: 'algum', de: [fato('F05'), fato('F09')] },
        { tipo: 'algum', de: [fato('F07'), fato('F10')] },
        { tipo: 'algum', de: [fato('F03'), fato('F04'), fato('F08')] },
      ],
    },
    liga: ['thiago', 'po_kraken', 'gh_tblemes', 'fg_thi_lemes', 'dc_tlemes'],
    comentario: 'Três caminhos independentes dando no mesmo CPF. Isso é atribuição. Um caminho só é fofoca.',
  },
  {
    id: 'F13', titulo: 'O post que sumiu', fonte: 'B', credibilidade: 2,
    texto: 'Em 20/11 @tblemes escreveu no Piu "semana que vem vai ser histórica kkkkj 🌊". O post foi apagado, mas o Arquivo do Tempo guardou.',
    gatilho: { tipo: 'algum', de: [v('piu_tblemes_historica'), f('wayback', 'piu.exemplo/tblemes')] },
    liga: ['piu_tblemes', 's_tblemes'],
  },

  // ---------- bandeira falsa ----------
  {
    id: 'F20', titulo: 'Kraken_CE estava ao vivo', fonte: 'A', credibilidade: 1, revelaPessoa: 'chico',
    texto: 'Chico (Kraken_CE) fazia live no TikTaque das 21:00 às 01:30 de 26/11, com 4,2 mil espectadores, quando o anúncio saiu no Porão às 22:40.',
    gatilho: { tipo: 'todos', de: [v('tt_chico_live_2611'), fato('F01')] }, liga: ['chico', 'tt_kraken_ce', 'piu_kraken_ce'],
    comentario: 'Álibi com 4,2 mil testemunhas e chat gravado. O promotor agradece, o linchamento não.',
  },
  {
    id: 'F21', titulo: 'Gíria de figurino', fonte: 'C', credibilidade: 3,
    texto: 'O anúncio usa "arretado" no sentido errado e manda salve para Fortaleza sem motivo. O resto do texto tem "pq msm" e "kkkkj", padrão do tlemes de Joinville. Pista plantada.',
    gatilho: { tipo: 'todos', de: [fato('F01'), { tipo: 'algum', de: [v('dc_tlemes_print'), v('piu_tblemes')] }] },
    liga: ['po_kraken', 'dc_tlemes'],
  },
  {
    id: 'F22', titulo: 'Os nicks não têm a mesma idade', fonte: 'B', credibilidade: 2,
    texto: 'Kraken_CE existe desde 2024. kr4k3n_br existe desde 2019 e está ligado a um IP de Joinville. Nome igual não é pessoa igual.',
    gatilho: { tipo: 'todos', de: [fato('F06'), { tipo: 'algum', de: [v('tt_kraken_ce'), v('piu_kraken_ce')] }] },
    liga: ['s_kraken_ce', 's_kr4k3n'],
  },

  // ---------- vetor e insider ----------
  {
    id: 'F30', titulo: 'Acesso à venda', fonte: 'C', credibilidade: 2,
    texto: '0xBalcão anunciou em 12/11 acesso a "varejo BR, 1.200 lojas, faturamento 4 bi" via VPN SSL com conta de serviço sem MFA. Vendido em 16/11.',
    gatilho: v('me_balcao_varejo'), liga: ['me_balcao', 's_megalar'],
    comentario: '1.200 lojas e 4 bi. Ou é a MegaLar ou é muita coincidência, e coincidência não fatura.',
  },
  {
    id: 'F31', titulo: 'O print fala demais', fonte: 'A', credibilidade: 2,
    texto: 'O EXIF do print do anúncio: Software Greenshot, autor wsaraiva, computador MGL-INFRA-07. O vendedor tirou print da máquina de quem vendeu.',
    gatilho: f('exif', 'print_painel_vpn.png'), liga: ['me_balcao', 's_wsaraiva', 's_host'],
    comentario: 'Ele borrou o hostname e deixou o nome de usuário no metadado. Censura com peneira.',
  },
  {
    id: 'F32', titulo: 'A VPN que ninguém desligou', fonte: 'A', credibilidade: 1,
    texto: 'A transparência de certificados mostra vpn-old.megalar.exemplo emitido desde 2019 e renovado automaticamente até hoje.',
    gatilho: f('certs', 'megalar.exemplo'), liga: ['s_vpnold', 's_megalar'],
    comentario: 'O certificado renovou sozinho porque a automação funciona. Pena que ninguém automatizou desligar o appliance.',
  },
  {
    id: 'F33', titulo: 'vpn-old ainda responde', fonte: 'A', credibilidade: 1,
    texto: 'DNS passivo: vpn-old.megalar.exemplo aponta para 198.51.100.23, visto pela última vez ontem.',
    gatilho: { tipo: 'algum', de: [f('dns', 'vpn-old.megalar.exemplo'), f('dns', '198.51.100.23')] }, liga: ['s_vpnold', 's_ip_vpnold'],
  },
  {
    id: 'F34', titulo: 'Sem MFA porque "não suporta"', fonte: 'A', credibilidade: 1,
    texto: 'No grupo Infra MegaLar, em 14/10, Wellington diz que a svc_vpn_backup fica sem MFA porque o appliance velho não suporta. Em 05/11 promete desligar a vpn-old "semana que vem".',
    gatilho: { tipo: 'algum', de: [v('zz_wel_mfa'), v('zz_wel_semana_que_vem')] }, liga: ['zz_wellington', 's_svc', 's_vpnold'],
    comentario: '"Semana que vem" é a unidade de tempo mais longa da TI.',
  },
  {
    id: 'F35', titulo: 'O vetor', fonte: 'A', credibilidade: 2,
    texto: 'Vetor inicial provável: credencial válida da conta svc_vpn_backup (sem MFA) na VPN SSL legada vpn-old.megalar.exemplo, vendida por um IAB. ATT&CK T1133 e T1078.',
    gatilho: { tipo: 'todos', de: [fato('F30'), fato('F34'), { tipo: 'algum', de: [fato('F32'), fato('F33')] }] },
    liga: ['s_vpnold', 's_svc', 'me_balcao'],
    comentario: 'Isso aqui a MegaLar consegue corrigir hoje. Manda pro Nelson antes de terminar o relatório, se quiser.',
  },
  {
    id: 'F36', titulo: 'Deus é fiel e o pix caiu', fonte: 'B', credibilidade: 3,
    texto: 'Em 18/11, dois dias depois da venda do acesso, Wellington posta moto zero no Fotogrã. No ConectaIn, em 03/11, reclamava de não ser reconhecido.',
    gatilho: { tipo: 'todos', de: [v('fg_wel_moto'), v('cin_wel_reconhecimento')] }, liga: ['fg_wel_saraiva', 'cin_wellington'],
    comentario: 'Moto nova não é crime. Moto nova dois dias depois de 0,4 BTC entrar numa carteira, aí é cronologia.',
  },
  {
    id: 'F37', titulo: 'O dinheiro do insider', fonte: 'A', credibilidade: 2,
    texto: 'A carteira do 0xBalcão pagou 0,4 BTC em 16/11 a uma carteira que sacou na CambioFácil em 17/11. Rótulo KYC: "W. S******, Osasco/SP".',
    gatilho: { tipo: 'algum', de: [f('blockchain', 'bc1q787v0l69ds2x2hq3wq2nszlelrgpcgyda6gyaj'), f('blockchain', 'bc1qkzpkdz75ezmzmw23agys8r9pxffcfs9tqgqh3x')] },
    liga: ['s_carteira_balcao', 's_carteira_insider', 's_cambiofacil'],
  },
  {
    id: 'F38', titulo: 'Wellington é o insider', fonte: 'B', credibilidade: 2, revelaPessoa: 'wellington',
    texto: 'wsaraiva no EXIF, a conta sem MFA defendida por ele, o saque KYC W. S****** em Osasco e a moto: Wellington Saraiva vendeu a credencial da svc_vpn_backup.',
    gatilho: { tipo: 'todos', de: [fato('F31'), { tipo: 'algum', de: [fato('F34'), fato('F37')] }, { tipo: 'algum', de: [fato('F36'), fato('F37')] }] },
    liga: ['wellington', 'zz_wellington', 'cin_wellington', 'fg_wel_saraiva', 's_wsaraiva'],
    comentario: 'Insider raramente é gênio do crime. Geralmente é alguém que se sentiu invisível e achou um comprador que o viu.',
  },
  {
    id: 'F39', titulo: 'Débora só está cansada', fonte: 'B', credibilidade: 2, revelaPessoa: 'debora',
    texto: 'Débora Nunes reclama da MegaLar no Piu, mas é do RH, sem acesso a VPN ou infraestrutura. Raiva pública não é capacidade técnica.',
    gatilho: { tipo: 'todos', de: [v('piu_debora_desabafo'), v('cin_debora')] }, liga: ['debora', 'piu_debora', 'cin_debora'],
  },
  {
    id: 'F40', titulo: 'Kraken pagou o Balcão', fonte: 'A', credibilidade: 2,
    texto: 'A carteira operacional que recebeu 2,8 BTC do resgate pagou 2,5 BTC à carteira do 0xBalcão em 16/11, dia em que o anúncio virou VENDIDO.',
    gatilho: f('blockchain', 'bc1q38gcs3cawnsskw307ku7g376yrwz8z4euyk4yu'), liga: ['s_carteira_op', 's_carteira_balcao', 's_carteira_resgate'],
  },
  {
    id: 'F41', titulo: 'Vendido pro pessoal da maré', fonte: 'C', credibilidade: 2,
    texto: 'No canal do Telegrama do 0xBalcão, em 16/11: "VENDIDO varejo BR pro pessoal da maré 🌊".',
    gatilho: v('tg_balcao_vendido'), liga: ['tg_balcaoacessos', 's_balcao'],
  },

  // ---------- grupo ----------
  {
    id: 'F50', titulo: 'O Siri quer 300 Gbps', fonte: 'C', credibilidade: 3, revelaPessoa: 'kaique',
    texto: 'u/siri_stress pergunta no Rabisco como "aguentar 300 Gbps na segunda de madrugada". O DDoS do anúncio tem dono e ele pede ajuda em fórum público.',
    gatilho: v('rb_siri_memcached'), liga: ['rb_siri_stress', 's_siri'],
    comentario: 'Pedir dica de crime em fórum aberto com o mesmo nick do grupo. A geração que cresceu com tutorial.',
  },
  {
    id: 'F51', titulo: 'O loader', fonte: 'B', credibilidade: 2,
    texto: 'A análise publicada no Colar descreve o loader do Maré Baixa (SHA-256 cfd9c949...) e o C2 203.0.113.66.',
    gatilho: { tipo: 'algum', de: [v('cl_loader'), f('hash', 'cfd9c949536fb2720203230dd67480393d7ff587dff789e15d65100861c6f644')] },
    liga: ['s_hash_loader', 's_ip_c2'],
  },

  // ---------- mandante (segredo) ----------
  {
    id: 'F60', titulo: 'Previsão precisa demais', fonte: 'C', credibilidade: 4,
    texto: 'Em 10/11, Otávio Prado Reis, CISO da MegaLar, "previu" no ConectaIn um ataque de ransomware ao varejo na Cyber Monday começando por VPN legada.',
    gatilho: v('cin_otavio_previsao'), liga: ['cin_otavio'],
    comentario: 'Ou ele é vidente, ou leu o próprio pedido de orçamento.',
  },
  {
    id: 'F61', titulo: 'Um certificado para dois donos', fonte: 'A', credibilidade: 2,
    texto: 'O certificado TLS de marebaixa-imprensa.exemplo, o site de imprensa do grupo, também cobre painel.escudoprado.exemplo. Alguém administra os dois.',
    gatilho: f('certs', 'marebaixa-imprensa.exemplo'), liga: ['s_imprensa', 's_painel', 's_escudo'],
    comentario: 'SAN compartilhado é o equivalente a dois inimigos mortais com a mesma conta de luz.',
  },
  {
    id: 'F62', titulo: 'WHOIS sem privacidade', fonte: 'A', credibilidade: 2,
    texto: 'escudoprado.exemplo está registrado em nome de Otávio Prado Reis, sem proteção de privacidade.',
    gatilho: f('whois', 'escudoprado.exemplo'), liga: ['s_escudo', 'otavio'],
  },
  {
    id: 'F63', titulo: 'Adiantamento', fonte: 'A', credibilidade: 2,
    texto: 'Em 14/11 uma carteira sacada na CambioFácil com KYC "O. P**** R***, São Paulo/SP" pagou 1,0 BTC à carteira operacional do Kraken, com OP_RETURN "adiantamento".',
    gatilho: { tipo: 'algum', de: [f('blockchain', 'bc1q0ar6d06vskl26k5vtpyzhg9z6m4f8fw9wg7l38'), { tipo: 'todos', de: [f('blockchain', 'bc1q38gcs3cawnsskw307ku7g376yrwz8z4euyk4yu'), fato('F62')] }] },
    liga: ['s_carteira_otavio', 's_carteira_op'],
  },
  {
    id: 'F64', titulo: 'O CISO encomendou o próprio incêndio', fonte: 'B', credibilidade: 3, revelaPessoa: 'otavio',
    texto: 'Certificado compartilhado com a consultoria dele, WHOIS no nome dele, adiantamento de carteira com KYC compatível e a previsão no ConectaIn: Otávio Prado Reis provavelmente contratou o Maré Baixa para vender a Escudo Prado como salvação.',
    gatilho: { tipo: 'todos', de: [fato('F61'), fato('F62'), { tipo: 'algum', de: [fato('F63'), fato('F60')] }] },
    liga: ['otavio', 'cin_otavio', 'po_kraken', 's_escudo'],
    comentario: 'Isso aqui sai do relatório técnico e vai direto para o jurídico e para o conselho da MegaLar. Não para o Otávio. Pelo amor de Deus, não para o Otávio.',
  },
];
