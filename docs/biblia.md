# Fonte Aberta: bíblia do caso Maré Baixa

Documento de referência para quem escreve conteúdo do jogo. Tudo que está aqui é canônico: ids, datas, endereços, nomes. Não invente outro id para algo que já tem id aqui.

## Regras de escrita (valem para tudo)

- Português do Brasil com acentuação correta. Código e ids em ASCII.
- **Nunca usar travessão** (os caracteres U+2013 e U+2014). Use vírgula, dois-pontos, parênteses ou frase nova. O teste `npm test` acusa qualquer um.
- Humor ácido e seco, mas técnica 100% correta (OSINT, CTI, ATT&CK, TLP, Admiralty, LGPD, Marco Civil). O humor nunca pode ensinar coisa errada.
- Mundo fictício: domínios sempre `.exemplo` ou `.onion`; IPs só dos blocos de documentação (192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24); e-mails `@algo.exemplo`; telefones com prefixo `9 0000` (ex.: `(47) 9 0000-3121`); CPF sempre mascarado (`***.482.***-**`).
- As redes imitam o layout e o jeito das redes de verdade, mas **nunca** usam nome, logo ou marca real (nada de "Twitter", "X", "Instagram", "Meta", "Discord" etc. em texto visível). Os nomes são: Piu, Fotogrã, Rostolivro, ConectaIn, Discórdia, Telegrama, ZapZap, CódigoHub, TikTaque, Rabisco. Buscador: Farejador.
- O jogador é neutro quanto a gênero: evitar "você está cansado/cansada"; prefira "bateu o cansaço".
- Volume: cada rede precisa de ruído realista (gente comum, piada, propaganda, briga) além das pistas. Uma pista boa fica escondida entre posts normais.
- Nenhum crime ensinado em passo a passo. Pode citar técnica, ferramenta e ATT&CK, sem receita operacional.

## Premissa

A analista júnior de CTI da **Lupa Ácida Inteligência** (Curitiba, sala comercial em cima de uma farmácia no Batel) recebe às 03:00 de sexta-feira, 27/11/2026 (Black Friday), o alerta: no fórum .onion **Porão**, o usuário **Kraken** anunciou que o grupo **Maré Baixa** vai cifrar e derrubar a **MegaLar** (rede de varejo de casa e construção, 1.200 lojas, sede em Barueri/SP) às 03:00 de segunda-feira 30/11/2026, véspera do pico da Cyber Monday. O site de vazamento do grupo tem contagem regressiva. A MegaLar contratou a Lupa Ácida. Prazo do jogo: 72 h.

- Início: `2026-11-27T03:00:00-03:00`
- Prazo: `2026-11-30T03:00:00-03:00`
- Posts com data depois do início só aparecem quando o relógio do jogo chega lá. Use isso: o caso anda enquanto o jogador investiga.
- `apagadoEm` faz o post sumir naquele horário.

## A verdade (o que o jogador precisa descobrir)

1. **Operador e líder do Maré Baixa**: Kraken no Porão (antigo `kr4k3n_br`) é **Thiago Bastos Lemes**, 27, Joinville/SC, desenvolvedor freelancer, ex-dev de fintech. Escreve "pq msm", "kkkkj", "slk" e usa o bordão **"maré baixa, peixe na rede"** (também no README do repo dele).
2. **Vetor inicial**: VPN SSL antiga esquecida, `vpn-old.megalar.exemplo` (198.51.100.23), appliance de 2019 que ninguém desligou depois da migração, com a conta de serviço `svc_vpn_backup` **sem MFA** (o appliance velho "não suporta"). ATT&CK: T1133 External Remote Services e T1078 Valid Accounts.
3. **Corretor de acesso (IAB)**: **0xBalcão** anunciou o acesso no mercado .onion Balcão em 12/11, vendeu em 16/11 para "o pessoal da maré" por 2,5 BTC.
4. **Insider**: **Wellington Saraiva**, 41, analista de infraestrutura da MegaLar há 6 anos, preterido na promoção de 02/11, vendeu a credencial ao 0xBalcão por 0,4 BTC. Comprou moto nova em 18/11.
5. **Bandeira falsa**: o grupo planta pistas apontando para **Francisco "Chico" Holanda**, 22, streamer de Fortaleza com o nick **Kraken_CE**. Ele é inocente. Prova: estava em live no TikTaque na hora do anúncio, o nick dele é de 2024 enquanto `kr4k3n_br` é de 2019, o vazamento antigo liga `kr4k3n_br` a um IP de Joinville, e a "gíria cearense" do anúncio é forçada ("arretado" usado errado).
6. **Segredo (final secreto)**: o mandante é **Otávio Prado Reis**, 52, CISO da MegaLar. Encomendou o ataque para provar que precisava de orçamento e vender a própria consultoria, **Escudo Prado**, como resposta ao incidente. Provas: o site "de imprensa" do grupo usa um certificado TLS que também cobre `painel.escudoprado.exemplo`; o WHOIS de `escudoprado.exemplo` não tem privacidade e mostra o nome dele; a carteira dele pagou 1,0 BTC de adiantamento à carteira operacional do Kraken em 14/11; e no ConectaIn ele "previu" o ataque com precisão suspeita em 10/11. Durante o jogo ele pressiona para culpar o streamer.

Outros membros do grupo (secundários): **Ostra** (negociador, escreve educado e em inglês ruim no site de vazamento) e **Siri** (DDoS; no Rabisco é `u/siri_stress`, Kaique Moraes, 20, Campinas, pergunta sobre botnet para "segunda de madrugada").

## Elenco (ids de pessoa = ids de retrato)

| id | Nome | Idade | Quem é |
|---|---|---|---|
| vera | Vera Kowalski | 58 | Chefe da Lupa Ácida, ex-perita da PF, café como doutrina |
| bruna | Bruna Tavares | 31 | Analista sênior da Lupa, sarcasmo nível produção |
| helio | Hélio Fontana | 63 | Jurídico da Lupa, escreve em CAIXA ALTA |
| nelson | Nelson Uchôa | 45 | Coordenador do SOC da MegaLar, exausto |
| thiago | Thiago Bastos Lemes | 27 | Kraken |
| jessica | Jéssica Amaral | 26 | Namorada do Thiago, doceira em Joinville, posta tudo |
| sueli | Sueli Bastos Lemes | 59 | Mãe do Thiago, orgulhosa em público |
| luana | Luana Ribeiro | 27 | Amiga do casal em Joinville |
| chico | Francisco Holanda | 22 | Streamer Kraken_CE, Fortaleza, inocente |
| tati | Tatiane Gomes | 24 | Fã e moderadora das lives do Chico |
| wellington | Wellington Saraiva | 41 | Insider, infra da MegaLar, Osasco/SP |
| priscila | Priscila Ota | 38 | Esposa do Wellington |
| jorge | Jorge Pereira | 70 | Tio do Wellington, comenta tudo no Rostolivro |
| otavio | Otávio Prado Reis | 52 | CISO da MegaLar, thought leader |
| debora | Débora Nunes | 35 | RH da MegaLar, reclama publicamente, inocente (pista falsa) |
| marcos | Marcos Dib | 44 | Gerente de loja MegaLar, posta promoção |
| kaique | Kaique Moraes | 20 | Siri, DDoS |
| patricia | Patrícia Moura | 39 | Jornalista de tecnologia, quer furo |
| fernando | Fernando Lacerda | 33 | Influencer "Fernando Hype", opina sem saber |
| rafa | Rafael Kim | 30 | Pesquisador de segurança gente boa, posta IoCs |
| cida | Aparecida Souza | 67 | Tutorial: vítima do golpe do Pix |
| anderson | Anderson Paiva | 29 | Tutorial: golpista |

0xBalcão e Ostra não têm rosto.

## Linha do tempo

| Data | Evento |
|---|---|
| 2019-06 | Base "ForumGamer" vaza: `thiago.lemes.dev@correio.exemplo` cadastrado como `kr4k3n_br`, IP 203.0.113.41 (Joinville/SC) |
| 2019-08 | Certificado de `vpn-old.megalar.exemplo` emitido pela primeira vez |
| 2021-03-14 | Kraken cria thread no Porão vendendo cheat; assinatura com `discordia.exemplo/convite/peixeboi` |
| 2024-02 | Chico cria o nick Kraken_CE no TikTaque |
| 2026-10-14 | No grupo ZapZap "Infra MegaLar", Wellington diz que a `svc_vpn_backup` fica sem MFA porque o appliance velho não suporta |
| 2026-11-02 | Wellington é preterido na promoção a coordenador |
| 2026-11-03 | Post amargurado do Wellington no ConectaIn |
| 2026-11-05 | ZapZap: Nelson pergunta se a vpn-old já foi desligada; Wellington: "semana que vem" |
| 2026-11-10 | Otávio publica no ConectaIn a "previsão" de ataque ao varejo na Cyber Monday |
| 2026-11-12 | 0xBalcão anuncia no mercado Balcão o acesso "varejo BR, 1.200 lojas, VPN SSL, conta de serviço sem MFA" |
| 2026-11-14 | Carteira do Otávio paga 1,0 BTC à carteira operacional do Kraken |
| 2026-11-16 | Anúncio marcado VENDIDO; Telegrama do Balcão: "vendido pro pessoal da maré 🌊"; carteira do Kraken paga 2,5 BTC ao Balcão; Balcão paga 0,4 BTC ao insider |
| 2026-11-17 | Insider saca na exchange CambioFácil (KYC "W. S******, Osasco") |
| 2026-11-18 | Wellington posta a moto nova no Fotogrã |
| 2026-11-20 | Thiago posta no Piu "semana que vem vai ser histórica kkkkj" (apagado no jogo em 27/11 08:00, sobra no Wayback); registrado `marebaixa-imprensa.exemplo` |
| 2026-11-26 21:00 a 2026-11-27 01:30 | Live do Chico no TikTaque (4,2 mil espectadores) |
| 2026-11-26 22:40 | Kraken anuncia o ataque no Porão |
| 2026-11-27 01:10 | Patrícia posta no Piu sobre o rumor |
| durante o jogo | ver seção "Eventos durante as 72 h" |

## Esquema de URLs (o navegador do jogo)

Endereços sem protocolo. Todo link dentro de post que bate com estes formatos abre no navegador.

- Piu: `piu.exemplo` (início), `piu.exemplo/<handle>`, `piu.exemplo/<handle>/status/<postId>`, `piu.exemplo/busca?q=`
- Fotogrã: `fotogra.exemplo/<handle>`, `fotogra.exemplo/p/<postId>`, `fotogra.exemplo/explorar/tags/<tag>`, `fotogra.exemplo/busca?q=`
- Rostolivro: `rostolivro.exemplo/<handle>`, `rostolivro.exemplo/posts/<postId>`, `rostolivro.exemplo/grupos/<canal>`, `rostolivro.exemplo/busca?q=`
- ConectaIn: `conectain.exemplo/in/<handle>`, `conectain.exemplo/posts/<postId>`, `conectain.exemplo/empresa/<slug>`, `conectain.exemplo/busca?q=`
- Discórdia: `discordia.exemplo/convite/<codigo>` (entra no servidor), `discordia.exemplo/canais/<servidor>/<canal>`
- Telegrama: `telegrama.exemplo/s/<canal>` (prévia web de canal público)
- CódigoHub: `codigohub.exemplo/<usuario>`, `codigohub.exemplo/<usuario>/<repo>`, `.../<repo>/commits`, `.../<repo>/commit/<hash>`, `codigohub.exemplo/busca?q=`
- TikTaque: `tiktaque.exemplo/@<handle>`, `tiktaque.exemplo/@<handle>/video/<postId>`, `tiktaque.exemplo/@<handle>/lives`, `tiktaque.exemplo/busca?q=`
- Rabisco: `rabisco.exemplo/r/<sub>`, `rabisco.exemplo/r/<sub>/comentarios/<postId>`, `rabisco.exemplo/u/<handle>`, `rabisco.exemplo/busca?q=`
- Farejador (buscador): `farejador.exemplo/?q=`
- Sites comuns: `megalar.exemplo`, `marebaixa-imprensa.exemplo`, `escudoprado.exemplo`, `lupaacida.exemplo`
- Onion (só abrem no Navegador Tor):
  - Porão: `poraokeucrlbqbnccn2dhu6sm7b3jedj2fsulrcbgvnksojzwhsq4xj7.onion` (`/`, `/secao/<id>`, `/thread/<id>`, `/membro/<handle>`, `/registrar`)
  - Site de vazamento Maré Baixa: `marebaixadnyepbvys4kwtso26pvbwu72jmvaofdbyehm3cor423inl4.onion` (`/`, `/vitima/<slug>`, `/chat/<slug>`)
  - Mercado Balcão: `balcao6efhhpsianls6wqtvb4y3zmmdubcgfkbaedla3teilld37opcd.onion` (`/`, `/anuncio/<id>`, `/vendedor/<handle>`)
  - Colar (paste): `colarki2fa6qeraq73wilfyrykhz73z2xhqlaaiiw6o576lhhggt42pu.onion` (`/`, `/<pasteId>`)

## Carteiras (BTC, fictícias)

| Endereço | Dono | Movimento |
|---|---|---|
| `bc1qmar3ez4aec09e2elvv7h9yyuey6l4t3yql5sad` | Resgate do Maré Baixa (publicada no site de vazamento) | recebeu 3,1 BTC da Farmácia Bom Preço em 2026-08-22; mandou 0,3 para a carteira do café e 2,8 para a operacional |
| `bc1qcafem6xgf8jgdyatwjudas3sqw9qe90h32s3er` | "Me pague um café" do README do Thiago | recebeu 0,3 da carteira de resgate (o erro de OPSEC que liga tudo) |
| `bc1q38gcs3cawnsskw307ku7g376yrwz8z4euyk4yu` | Operacional do Kraken | recebeu 2,8 (resgate) e 1,0 (Otávio, 14/11); pagou 2,5 ao Balcão em 16/11 |
| `bc1q787v0l69ds2x2hq3wq2nszlelrgpcgyda6gyaj` | 0xBalcão (aparece no anúncio para pagamento) | recebeu 2,5; pagou 0,4 ao insider em 16/11 |
| `bc1qkzpkdz75ezmzmw23agys8r9pxffcfs9tqgqh3x` | Insider (Wellington) | recebeu 0,4; sacou na CambioFácil em 17/11 (rótulo da exchange: KYC "W. S******, Osasco/SP") |
| `bc1q0ar6d06vskl26k5vtpyzhg9z6m4f8fw9wg7l38` | Otávio | retirada da CambioFácil (KYC "O. P**** R***, São Paulo/SP"); pagou 1,0 à operacional em 14/11 com OP_RETURN "adiantamento" |

## Outros identificadores canônicos

- E-mail do Thiago: `thiago.lemes.dev@correio.exemplo`
- Handles do Thiago: Porão `Kraken` (antigo `kr4k3n_br`), Discórdia `tlemes`, CódigoHub `tblemes`, Piu `tblemes`, Fotogrã `thi.lemes`, Rabisco não tem
- Repo do Thiago: `codigohub.exemplo/tblemes/rede-de-arrasto` (scraper "acadêmico" em Python; README com "maré baixa, peixe na rede" e a carteira do café)
- Commit com e-mail: hash `9f3c2a1`, autor `Thiago L <thiago.lemes.dev@correio.exemplo>`
- Prompt no print do Discórdia: `tbastos@arrasto:~/rede_de_arrasto$`
- Servidor Discórdia: `peixeboi` ("Peixe Boi Cheats"), convite de 2021 ainda válido
- Insider: usuário de rede `wsaraiva`, máquina `MGL-INFRA-07`, conta `svc_vpn_backup`
- Chico: TikTaque `kraken_ce`, Piu `Kraken_CE`
- Siri: Rabisco `siri_stress`
- Amostra do loader publicada no Colar: SHA-256 `cfd9c949536fb2720203230dd67480393d7ff587dff789e15d65100861c6f644`
- C2 citado no paste: `203.0.113.66`
- Domínio de imprensa do grupo: `marebaixa-imprensa.exemplo`, certificado com SANs `marebaixa-imprensa.exemplo` e `painel.escudoprado.exemplo`
- Empresa do Otávio: Escudo Prado Consultoria, `escudoprado.exemplo`
- Exchange: CambioFácil

## Pistas obrigatórias por rede (ids fixos)

O motor dispara "fatos" quando o jogador vê estes posts ou perfis. Os ids precisam existir exatamente assim. O texto pode ser escrito livremente desde que a pista esteja lá, legível e sem destaque exagerado.

### Piu (`src/caso/mare/piu.ts`)
- Perfil `piu_tblemes` (Thiago, handle `tblemes`, poucos seguidores, bio "dev. café. código. 🐙", local "SC").
- Post `piu_tblemes_historica` em 2026-11-20 21:13: "semana que vem vai ser histórica kkkkj 🌊", `apagadoEm: 2026-11-27T08:00:00-03:00`.
- Perfil `piu_kraken_ce` (Chico, handle `Kraken_CE`, 31 mil seguidores, bio de streamer de Fortaleza, link para o TikTaque).
- Post `piu_chico_nao_sou_eu` em 2026-11-28T05:00 (aparece durante o jogo): Chico desesperado, "não sou hacker, eu mal sei usar o Excel".
- Perfil `piu_patricia` (jornalista) e post `piu_patricia_rumor` em 2026-11-27T01:10.
- Perfil `piu_rafa` (pesquisador) com post `piu_rafa_ioc` em 2026-11-27T09:30 apontando o site de vazamento e o hash do loader.
- Perfil `piu_debora` (Débora, reclama da MegaLar) com post `piu_debora_desabafo` em 2026-11-24: "essa empresa vai quebrar e eu vou rir" (pista falsa).
- Perfil `piu_otavio` (CISO, verificado) e `piu_fernando` (influencer).
- Posts de gente acusando o Chico (linchamento crescente durante o jogo), memes de Black Friday, promoções da MegaLar, gente reclamando de entrega.

### Rabisco (`src/caso/mare/rabisco.ts`)
- Perfil `rb_siri_stress`, post `rb_siri_memcached` em 2026-11-27T09:00 em `r/redes`: pergunta sobre amplificação e "aguentar 300 Gbps na segunda de madrugada", respostas zoando e uma explicando que isso é crime (Lei 12.737).
- Post `rb_fortaleza_kraken` em `r/Fortaleza` em 2026-11-27T14:00: thread acusando o Chico, com resposta de alguém mostrando que ele estava em live.
- `r/MegaLar` com funcionários reclamando (Débora aparece), `r/segurancainformacao` discutindo o Maré Baixa.

### TikTaque (`src/caso/mare/tiktaque.ts`)
- Perfil `tt_kraken_ce` (Chico, criado em 2024-02-09).
- Post `tt_chico_live_2611`: registro de live de 2026-11-26 21:00 até 2026-11-27 01:30, 4,2 mil espectadores (`extra: { live: true, inicio, fim }`). É o álibi.
- Vídeos normais do Chico, e um vídeo `tt_chico_desabafo` em 2026-11-28T10:00.
- Perfil `tt_jessica` (doces) com vídeo `tt_jessica_bolo` em 2026-11-21 em que, no fundo, aparece o Thiago no PC com o adesivo de polvo e uma janela do Discórdia (descrição da cena).

### Fotogrã (`src/caso/mare/fotogra.ts`)
- Perfil `fg_thi_lemes` (Thiago, `thi.lemes`, público, poucos posts).
- Post `fg_thi_setup` em 2026-10-30 com mídia `IMG_20261030_224512.jpg`: setup com adesivo de polvo (kraken) no monitor, segundo monitor com o Discórdia. EXIF: câmera Pixel 7, GPS -26.3045, -48.8487 (Joinville/SC), data 2026:10:30 22:45:12.
- Perfil `fg_jessica` (doceira), post `fg_jessica_oktober` em 2026-10-12 com foto do casal na Oktoberfest de Blumenau marcando @thi.lemes, legenda "meu dev favorito".
- Perfil `fg_wel_saraiva` (Wellington), post `fg_wel_moto` em 2026-11-18 com mídia `IMG_20261118_101233.jpg`: moto zero na concessionária, legenda "Deus é fiel e o pix caiu 🙏🏍️", comentários do tio Jorge e da Priscila.
- Perfil `fg_otavio` (fotos de palestra) e `fg_debora`.
- Story do Thiago `fg_thi_story_madrugada` em 2026-11-27T04:20 com `apagadoEm: 2026-11-28T04:20:00-03:00` "noite longa 🌊☕", print de tela de terminal desfocado.

### Rostolivro (`src/caso/mare/rostolivro.ts`)
- Perfil `rl_sueli` (mãe do Thiago), post `rl_sueli_orgulho` em 2026-09-15: "Meu filho Thiago Bastos Lemes trabalha de casa com segurança de computador e comprou carro à vista, Deus abençoe" com check-in em Joinville; comentários da família.
- Perfil `rl_jorge` (tio do Wellington) comentando a moto; perfil `rl_wellington`.
- Grupo `megalar-ex-funcionarios` com posts de ex-funcionários; post `rl_grupo_vpn` de 2025 dizendo que "a VPN velha dos backups ainda funciona, ninguém desliga nada lá".
- Perfil `rl_otavio` com check-in em evento.

### ConectaIn (`src/caso/mare/conectain.ts`)
- Perfil `cin_wellington` (Analista de Infraestrutura Sênior na MegaLar, 6 anos; competências: FortiGuarda VPN, Active Directory, backup).
- Post `cin_wel_reconhecimento` em 2026-11-03: post amargurado sobre empresas que não reconhecem quem segura a casa.
- Perfil `cin_otavio` (CISO MegaLar, fundador da Escudo Prado Consultoria em "projetos paralelos").
- Post `cin_otavio_previsao` em 2026-11-10: prevê "um grande ataque de ransomware ao varejo brasileiro na semana da Cyber Monday, começando por VPN legada", e vende consultoria.
- Perfil `cin_debora` (RH, sem acesso técnico: é a prova de que ela não é insider).
- Página de empresa `megalar` com vaga aberta "Analista de Infraestrutura (migração de VPN legada)".
- Perfil `cin_thiago` (freelancer, "Python, scraping, automação"), Joinville.

### Discórdia (`src/caso/mare/discordia.ts`)
- Servidor `peixeboi` ("Peixe Boi Cheats"), entrada por `discordia.exemplo/convite/peixeboi`.
- Perfil `dc_tlemes` (Thiago, cargo "dev").
- Post `dc_tlemes_print` em 2026-11-08 no canal `peixeboi/dev`: print de terminal com prompt `tbastos@arrasto:~/rede_de_arrasto$` e um erro em Python.
- Mensagens com "pq msm", "kkkkj" e o bordão.

### Telegrama (`src/caso/mare/telegrama.ts`)
- Canal `balcaoacessos` (0xBalcão). Post `tg_balcao_vendido` em 2026-11-16: "VENDIDO varejo BR pro pessoal da maré 🌊".
- Canal `marebaixa_oficial` com anúncios do grupo (pt e ru ruim).

### ZapZap (`src/caso/mare/zapzap.ts`)
- Só existe como exportação, no app Arquivos. Perfis com rede `zapzap` (Nelson, Wellington, outros 4 da infra). Posts com canal `infra-megalar`.
- Post `zz_wel_mfa` em 2026-10-14: Wellington diz que a `svc_vpn_backup` fica sem MFA porque o appliance velho não suporta.
- Post `zz_nelson_vpnold` em 2026-11-05 e resposta `zz_wel_semana_que_vem`.

### CódigoHub (`src/caso/mare/codigohub.ts`)
- Perfil `gh_tblemes`, repo `rede-de-arrasto` (README com o bordão e a carteira do café).
- Post `gh_commit_email` (rede `codigohub`, `extra: { hash: '9f3c2a1', email: 'thiago.lemes.dev@correio.exemplo' }`) com mensagem "fix: timeout do arrasto".

### Porão, Mercado, Vazamento, Colar (`src/caso/mare/darkweb.ts`)
- Perfil `po_kraken` (handle `Kraken`, membro desde 2021-02, "antigo nick: kr4k3n_br").
- Post `po_anuncio` em 2026-11-26T22:40: o anúncio do ataque. Contém o bordão, o endereço do site de vazamento, o "salve pro pessoal de Fortaleza 🌵" e o "arretado" usado errado.
- Post `po_kraken_2021` em 2021-03-14 (venda de cheat) com assinatura `discordia.exemplo/convite/peixeboi`.
- Post `po_kraken_update` em 2026-11-28T03:00 (aparece no jogo), provocando.
- Perfil `po_balcao` e `me_balcao` (0xBalcão no mercado).
- Post `me_balcao_varejo` em 2026-11-12 com mídia `print_painel_vpn.png` (print do painel com hostname parcialmente borrado `vpn-o**.mega***.exemplo`; EXIF: Software Greenshot, Autor `wsaraiva`, Computador `MGL-INFRA-07`). Depois marcado VENDIDO em 16/11.
- Página do site de vazamento com contagem regressiva, carteira de resgate, link para `marebaixa-imprensa.exemplo`, vítimas antigas (Farmácia Bom Preço, uma transportadora, uma prefeitura fictícia).
- Paste `cl_loader` no Colar: análise do loader com o SHA-256 e o C2 `203.0.113.66`.

## Seletores (o caderno reconhece)

Definidos em `src/caso/mare/seletores.ts`. Se escrever uma variação no texto (ex.: `@tblemes`), tudo bem: o caderno normaliza @, maiúsculas e acentos.

## Eventos durante as 72 h

Posts com data entre o início e o prazo aparecem enquanto o jogador investiga. Use para dar vida: o linchamento do Chico cresce, a Patrícia publica mais, o Kraken provoca, o Siri pergunta, o Thiago posta story de madrugada, a MegaLar faz propaganda da Cyber Monday como se nada estivesse acontecendo.
