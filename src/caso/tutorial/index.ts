// Caso 0 (tutorial): o golpe do Pix no Fotogrã. Curto, ensina a mecânica.
import type { Caso } from '../../motor/tipos';
import { h } from '../../redes/comum';
import { registrar } from '../../redes/registro';

const d = (dia: number, hm: string) => `2026-11-${String(dia).padStart(2, '0')}T${hm}:00-03:00`;

export const casoTutorial: Caso = {
  id: 'tutorial',
  titulo: 'Golpe do Pix',
  inicio: d(26, '19:00'),
  prazo: d(27, '01:00'),
  briefing: 'Quinta à noite, véspera de Black Friday. A Dona Cida, vizinha da Vera, achou um iPhone por R$ 1.899 numa loja do Fotogrã e quer fazer o Pix antes da meia-noite "porque a promoção acaba". Você tem 6 horas para dizer se é golpe e por quê.',
  pessoas: [
    { id: 'anderson', nome: 'Anderson Paiva', retrato: 'anderson', resumo: '29 anos. Recebedor do Pix. Troca o nome da loja toda semana.' },
  ],
  perfis: [
    { id: 'tut_bia', rede: 'fotogra', handle: 'bia.importados.oficial', nome: 'Bia Importados ✨ Oficial', bio: 'iPhone lacrado com nota 📱\nEntrega pra todo Brasil 🇧🇷\nPromo Black Friday só hoje!!\n👇 Site oficial', site: 'bia-importados.exemplo', criadoEm: d(6, '10:12'), seguidores: 48200, seguindo: 3, suspeito: true, local: 'São Paulo', extra: { historicoNomes: ['ofertas.da.semana_', 'mega.promo.celulares', 'loja.ana.imports', 'bia.importados.oficial'], comentariosDesativados: true } },
    { id: 'tut_ze', rede: 'fotogra', handle: 'zecelulares', nome: 'Zé Celulares Assistência', bio: 'Assistência técnica desde 2009. Rua XV, Curitiba. Não vendemos pelo direct!', site: 'zecelulares.exemplo', criadoEm: '2014-03-02T09:00:00-03:00', seguidores: 2310, seguindo: 410, local: 'Curitiba' },
    { id: 'tut_cida', rede: 'fotogra', handle: 'cida.souza.67', nome: 'Cida Souza', pessoa: 'cida', retrato: 'cida', bio: 'Mãe, avó, crocheteira 🧶 Jesus no comando', criadoEm: '2019-07-11T14:00:00-03:00', seguidores: 212, seguindo: 380 },
  ],
  posts: [
    { id: 'tut_bia_p1', rede: 'fotogra', autor: 'tut_bia', data: d(24, '20:15'), texto: '🔥 iPhone 15 128GB LACRADO por R$ 1.899 no Pix!! Só 7 unidades. Chama no direct ou compra pelo site 👇 #blackfriday #iphone #promoção', curtidas: 12, midia: [{ id: 'IMG_iphone15_promo.jpg', tipo: 'foto', descricao: 'iPhone 15 azul sobre bancada de madeira, ao fundo um cartaz meio cortado com "...lulares Assistência"', reversa: [{ titulo: 'Zé Celulares Assistência no Fotogrã', url: 'fotogra.exemplo/zecelulares', data: '2025-09-18', nota: 'Mesma foto, 14 meses antes, sem o selo de promoção' }, { titulo: 'mega.promo.celulares (perfil removido)', url: 'fotogra.exemplo/mega.promo.celulares', data: '2026-10-30' }] }] },
    { id: 'tut_bia_p2', rede: 'fotogra', autor: 'tut_bia', data: d(22, '11:00'), texto: 'Cliente satisfeita é nossa maior alegria 💖 Obrigada Mariazinha de Recife! #depoimento', curtidas: 8, midia: [{ id: 'IMG_depoimento_print.jpg', tipo: 'print', descricao: 'Print de conversa com "cliente satisfeita"', printEstilo: 'chat', printTexto: 'Mariazinha: chegou!!! amei 😍😍\nBia: obrigada amor indica pras amigas', reversa: [{ titulo: 'Banco de imagens: "chat feliz cliente"', url: 'farejador.exemplo/?q=chat+feliz+cliente', data: '2021-05-02' }] }] },
    { id: 'tut_bia_p3', rede: 'fotogra', autor: 'tut_bia', data: d(26, '18:30'), texto: '⏰ ÚLTIMAS HORAS!! Promo acaba MEIA-NOITE. Depois volta pra R$ 5.499 #corre', curtidas: 31 },
    { id: 'tut_ze_p1', rede: 'fotogra', autor: 'tut_ze', data: '2025-09-18T15:20:00-03:00', texto: 'Chegou iPhone 15 para troca de tela aqui na loja. Cliente feliz, tela nova, preço justo. Não vendemos aparelho pelo direct, cuidado com golpe!', curtidas: 44, midia: [{ id: 'IMG_20250918_152044.jpg', tipo: 'foto', descricao: 'iPhone 15 azul sobre bancada de madeira, ao fundo o cartaz inteiro "Zé Celulares Assistência"', exif: { Make: 'samsung', Model: 'SM-A546E', DateTimeOriginal: '2025:09:18 15:20:44', Software: 'A546EXXU5BXF1' } }] },
    { id: 'tut_ze_p2', rede: 'fotogra', autor: 'tut_ze', data: d(25, '09:00'), texto: 'ATENÇÃO: perfis estão usando fotos da nossa loja para vender celular falso. Não somos nós. Denuncie.', curtidas: 120 },
    { id: 'tut_cida_p1', rede: 'fotogra', autor: 'tut_cida', data: d(23, '16:00'), texto: 'Toalhinha nova pro bazar da igreja 🧶🙏', curtidas: 37 },
  ],
  seletores: [
    { id: 't_handle', tipo: 'usuario', valor: 'bia.importados.oficial' },
    { id: 't_dominio', tipo: 'dominio', valor: 'bia-importados.exemplo' },
    { id: 't_pix', tipo: 'email', valor: 'anderson.ps.vendas@correio.exemplo', aliases: ['chave pix anderson.ps.vendas@correio.exemplo'] },
    { id: 't_nome', tipo: 'nome', valor: 'Anderson P. S.', aliases: ['anderson p s', 'anderson paiva', 'anderson p. souza'] },
    { id: 't_foto', tipo: 'chave', valor: 'IMG_iphone15_promo.jpg' },
  ],
  fatos: [
    { id: 'T1', titulo: 'Conta recém-nascida', fonte: 'A', credibilidade: 2, gatilho: { tipo: 'ver', alvo: 'tut_bia' }, liga: ['tut_bia', 't_handle'], texto: 'A conta existe desde 06/11/2026, já trocou de nome 4 vezes, tem 48 mil seguidores, segue 3 pessoas e desativou comentários.', comentario: 'Conta de três semanas com 48 mil seguidores é como bebê de terno: comprado.' },
    { id: 'T2', titulo: 'Foto emprestada', fonte: 'A', credibilidade: 1, gatilho: { tipo: 'ferramenta', ferramenta: 'reversa', consulta: 'IMG_iphone15_promo.jpg' }, liga: ['tut_bia', 'tut_ze'], texto: 'A foto do "iPhone lacrado" é de uma assistência técnica de Curitiba, publicada 14 meses antes. O cartaz no fundo foi cortado.', comentario: 'Busca reversa: o detector de mentira mais barato da internet.' },
    { id: 'T3', titulo: 'Domínio de três dias', fonte: 'A', credibilidade: 1, gatilho: { tipo: 'ferramenta', ferramenta: 'whois', consulta: 'bia-importados.exemplo' }, liga: ['t_dominio', 'tut_bia'], texto: 'bia-importados.exemplo foi registrado em 24/11/2026, com privacidade, num registrador barato. A "loja oficial" é mais nova que o pão da padaria.' },
    { id: 'T4', titulo: 'A Bia se chama Anderson', fonte: 'B', credibilidade: 2, revelaPessoa: 'anderson', gatilho: { tipo: 'ver', alvo: 'tut_arq_pix' }, liga: ['anderson', 't_pix', 'tut_bia'], texto: 'A chave Pix mandada no direct é anderson.ps.vendas@correio.exemplo e o banco mostra o recebedor "ANDERSON P. S.". Loja da Bia, conta do Anderson.', comentario: 'Nome do recebedor diferente do nome da loja: o sinal mais claro de golpe do Pix. O banco mostra antes de confirmar. Leia.' },
  ],
  ferramentas: {
    busca: [
      { chaves: ['bia', 'importados'], titulo: 'Reclame Já: "Bia Importados não entregou" (12 reclamações)', url: 'farejador.exemplo/?q=bia+importados+golpe', trecho: 'Paguei no Pix e me bloquearam. O perfil mudou de nome no dia seguinte...' },
      { chaves: ['ze', 'celulares'], titulo: 'Zé Celulares Assistência, Curitiba', url: 'zecelulares.exemplo', trecho: 'Assistência técnica desde 2009. Não vendemos pelo direct.' },
      { chaves: ['golpe', 'pix'], titulo: 'Como funciona o MED, Mecanismo Especial de Devolução do Pix', url: 'farejador.exemplo/?q=med+pix', trecho: 'Em caso de fraude, a vítima pede a devolução ao próprio banco em até 80 dias...' },
    ],
    whois: {
      'bia-importados.exemplo': 'Domain Name: BIA-IMPORTADOS.EXEMPLO\nRegistry Domain ID: D9921337-EX\nRegistrar: Domínio Barato Já Ltda\nCreation Date: 2026-11-24T02:11:09Z\nUpdated Date: 2026-11-24T02:11:09Z\nRegistry Expiry Date: 2027-11-24T02:11:09Z\nRegistrant Name: REDACTED FOR PRIVACY\nRegistrant Organization: Privacidade Total Proxy\nRegistrant Country: BR\nName Server: ns1.hospedagratis.exemplo\nName Server: ns2.hospedagratis.exemplo\nDNSSEC: unsigned',
      'zecelulares.exemplo': 'Domain Name: ZECELULARES.EXEMPLO\nRegistrar: Registro Nacional Exemplo\nCreation Date: 2011-02-14T13:00:00Z\nRegistry Expiry Date: 2027-02-14T13:00:00Z\nRegistrant Organization: Jose Carlos Celulares ME\nRegistrant State/Province: PR\nRegistrant Country: BR',
    },
    certs: {
      'bia-importados.exemplo': [{ id: '0x5e11', emissor: 'Certificado Grátis R3', emitido: '2026-11-24', expira: '2027-02-22', nomes: ['bia-importados.exemplo', 'www.bia-importados.exemplo', 'loja-ana-imports.exemplo', 'mega-promo-celulares.exemplo'] }],
    },
    dns: {
      'bia-importados.exemplo': [{ nome: 'bia-importados.exemplo', tipo: 'A', valor: '203.0.113.200', primeiro: '2026-11-24', ultimo: '2026-11-26' }],
    },
    wayback: {},
    usuariosExtra: {},
    vazamentos: {},
    carteiras: {},
    hashes: {},
  },
  onion: [],
  arquivos: [
    { id: 'tut_arq_pix', nome: 'Prints da Dona Cida (direct com a loja).txt', tipo: 'texto', de: 'Cida Souza', chegaEm: d(26, '19:20'), conteudo: `[19:02] Cida: boa noite minha filha, ainda tem o iphone azul?
[19:03] Bia Importados: tem sim amor!! últimas 2 unidades 😍
[19:03] Bia Importados: faz o pix que eu já separo, promo acaba meia noite
[19:04] Bia Importados: chave: anderson.ps.vendas@correio.exemplo
[19:05] Cida: no banco apareceu ANDERSON P. S. é você?
[19:05] Bia Importados: é meu sócio amor kkk pode mandar
[19:06] Bia Importados: se mandar até 20h ganha capinha de brinde 🎁

(print do aplicativo do banco)
Pix para: ANDERSON P. S.
Instituição: Banco Digital Exemplo S.A.
CPF: ***.718.***-**
Valor: R$ 1.899,00
[ Confirmar ]` },
  ],
  contatos: [
    { id: 'vera', nome: 'Vera Kowalski', retrato: 'vera', cargo: 'Diretora, Lupa Ácida' },
    { id: 'cida', nome: 'Dona Cida', retrato: 'cida', cargo: 'Vizinha da Vera' },
  ],
  mensagens: [
    { de: 'vera', em: d(26, '19:00'), texto: 'Treino antes do caos. Minha vizinha, Dona Cida, quer comprar um iPhone de R$ 1.899 no Fotogrã. Abre o Navegador, vai no Fotogrã e procura bia.importados.oficial. Olha a idade da conta.' },
    { de: 'vera', em: d(26, '19:01'), texto: 'Na foto do produto tem um botão "Reversa": busca reversa de imagem. Usa. Depois pega o site da bio, seleciona com o mouse, clica em "Anotar" e no caderno manda para o WHOIS.' },
    { de: 'cida', em: d(26, '19:20'), texto: 'Oi querida a Vera disse que você entende de internet. Mandei os prints no seu Arquivos. Posso pagar? A moça é tão educada 🙏' },
    { de: 'vera', em: d(26, '19:25'), texto: 'Quando tiver três motivos, abre o Relatório e responde. Curto e claro: a Dona Cida lê com a letra no tamanho 22.' },
    { de: 'vera', em: d(26, '19:00'), seFato: 'T4', texto: 'Viu? Nome do recebedor diferente da loja. Isso já salvava. O resto é para você ter certeza e explicar.' },
  ],
};

// Sites só do tutorial
registrar({
  id: 'bia', dominio: 'bia-importados.exemplo', nome: 'Bia Importados', icone: '<svg viewBox="0 0 24 24" width="24" height="24"><circle cx="12" cy="12" r="10" fill="#ff4fa3"/></svg>',
  renderizar: () => h('div', { class: 'site-golpe' },
    h('div', { class: 'golpe-faixa' }, '🔥 BLACK FRIDAY ANTECIPADA 🔥 SÓ HOJE 🔥 ESTOQUE LIMITADO 🔥'),
    h('h1', null, 'Bia Importados ✨ Loja Oficial'),
    h('p', null, 'iPhone 15 128GB LACRADO de R$ 5.499 por R$ 1.899 no Pix'),
    h('div', { class: 'golpe-relogio' }, 'Oferta termina em 00:59:59'),
    h('p', null, 'Pagamento SOMENTE via Pix. Cartão em manutenção. Site 100% seguro 🔒✅'),
    h('small', null, 'CNPJ: em breve. Endereço: São Paulo. Contato: direct.')),
  titulo: () => 'Bia Importados ✨ Loja Oficial',
});
registrar({
  id: 'ze', dominio: 'zecelulares.exemplo', nome: 'Zé Celulares', icone: '<svg viewBox="0 0 24 24" width="24" height="24"><rect x="6" y="2" width="12" height="20" rx="2" fill="#2d6a4f"/></svg>',
  renderizar: () => h('div', { class: 'site-ze' },
    h('h1', null, 'Zé Celulares Assistência'),
    h('p', null, 'Troca de tela, bateria e conector. Rua XV de Novembro, Curitiba/PR. Desde 2009.'),
    h('p', { class: 'ze-aviso' }, 'AVISO: não vendemos aparelhos pela internet nem pelo direct. Perfis usando nossas fotos são golpe. Denuncie.')),
  titulo: () => 'Zé Celulares Assistência',
});
