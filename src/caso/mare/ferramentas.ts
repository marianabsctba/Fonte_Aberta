// Dados das ferramentas do analista no caso Maré Baixa (ver docs/biblia.md).
// Tudo fictício: domínios .exemplo, IPs de documentação, carteiras inventadas.
import type { CapturaWayback, Carteira, Certificado, DadosFerramentas, InfoHash, RegistroDNS, ResultadoBusca, Transacao, Vazamento } from '../../motor/tipos';

type CertificadoMap = Record<string, Certificado[]>;

// ---------------------------------------------------------------------------
// Carteiras
// ---------------------------------------------------------------------------
const W = {
  resgate: 'bc1qmar3ez4aec09e2elvv7h9yyuey6l4t3yql5sad',
  cafe: 'bc1qcafem6xgf8jgdyatwjudas3sqw9qe90h32s3er',
  op: 'bc1q38gcs3cawnsskw307ku7g376yrwz8z4euyk4yu',
  balcao: 'bc1q787v0l69ds2x2hq3wq2nszlelrgpcgyda6gyaj',
  insider: 'bc1qkzpkdz75ezmzmw23agys8r9pxffcfs9tqgqh3x',
  otavio: 'bc1q0ar6d06vskl26k5vtpyzhg9z6m4f8fw9wg7l38',
  // contrapartes de apoio
  cfQuente: 'bc1q5hu0qy538y4p3ys438ldgvv7lav5h83cn5ahpx', // carteira quente da CambioFácil (saques)
  cfDeposito: 'bc1qhwgyr4f9er9ljzyp3wfuh4y8zxqmq5dfe3epda', // endereço de depósito na CambioFácil
  farmacia: 'bc1qqvt7dsjq6fe52mve8whwk70rnuyzdqszmuavgx', // pagadora do resgate da Farmácia Bom Preço
  gorjeta1: 'bc1q3ztemljespsal8wqafgf36dkzt8r6paxlyhlmr',
  gorjeta2: 'bc1qyf2cdnwfevhq2v8jspcykn0ta0fantjsrwp4r7',
  clienteBalcao: 'bc1qek7asx08rf3cfpwhcn9a89qk22rp7a7elvckls',
  mistura: 'bc1qpalul00pxjf4aer5l29sjjl84eq2p4mwyr3qlr',
  outraExchange: 'bc1q02rmz5wentaxp4zc6zxa4jrgvghavv6k7udqhf',
};

const TXS: Transacao[] = [
  {
    hash: 'fb6e0fd50d8a5299d58fa5bde6dce057591115342a2e1e2fce9205a291cf93ec',
    data: '2025-03-02 14:21',
    de: [W.gorjeta1],
    para: [{ endereco: W.cafe, valor: 0.0008 }],
    nota: 'Gorjeta pequena. Alguém gostou mesmo do scraper.',
  },
  {
    hash: '665649869f20bdc7c904065357d113b9a7dd5f655349037cef8a2f197d755313',
    data: '2025-09-19 09:02',
    de: [W.gorjeta2],
    para: [{ endereco: W.cafe, valor: 0.0015 }],
  },
  {
    hash: 'c9d4df384cfdc35f04d06f46b5d5969308d146d8effee1cfa1df8d6f09fb11e0',
    data: '2026-08-21 18:40',
    de: [W.outraExchange],
    para: [{ endereco: W.farmacia, valor: 3.1004 }],
    nota: 'Compra de BTC em exchange, um dia antes do pagamento do resgate.',
  },
  {
    hash: 'e013887a0278c575beb584088649f1c13c8f123ddd90cf416e3459430d9af43f',
    data: '2026-08-22 11:07',
    de: [W.farmacia],
    para: [{ endereco: W.resgate, valor: 3.1 }],
    nota: 'Pagamento de resgate (vítima pública no site de vazamento: Farmácia Bom Preço).',
  },
  {
    hash: '20eae528a97bdb07a7e165d4ddbf53345324eb0b6cf0079f91dd01563336c6a5',
    data: '2026-08-23 02:14',
    de: [W.resgate],
    para: [
      { endereco: W.cafe, valor: 0.3 },
      { endereco: W.op, valor: 2.8 },
    ],
    nota: 'Divisão do resgate em duas saídas. Uma delas vai para um endereço publicado num README. Alguém vai ter uma conversa difícil com o próprio OPSEC.',
  },
  {
    hash: '67d8cad1b574597520dae6a5181ca7a0910d45fe3f2b809b263c7860158bc0a2',
    data: '2026-09-30 22:51',
    de: [W.clienteBalcao],
    para: [{ endereco: W.balcao, valor: 0.9 }],
    nota: 'Pagamento anterior ao vendedor. Outro acesso, outra vítima.',
  },
  {
    hash: '9bf1c9d7103c32cd850dd3ba2a014c44e9d49a58bee29c2198212b2465e0f92e',
    data: '2026-10-02 03:30',
    de: [W.balcao],
    para: [{ endereco: W.mistura, valor: 0.85 }],
  },
  {
    hash: '8a012ecc8ab8a082fbb725ca8815ee70a5af50774a8a37d3fe6228032aeaff12',
    data: '2026-11-13 16:05',
    de: [W.cfQuente],
    para: [{ endereco: W.otavio, valor: 1.0021 }],
    nota: 'Saque da CambioFácil. Rótulo da exchange (resposta a ofício, KYC): O. P**** R***, São Paulo/SP.',
  },
  {
    hash: 'a372c75c0825b0cea61d00c8e9356c26b670d43091cc4379a9ce90d4c9d92830',
    data: '2026-11-14 07:48',
    de: [W.otavio],
    para: [{ endereco: W.op, valor: 1.0 }],
    nota: 'OP_RETURN: "adiantamento"',
  },
  {
    hash: '6df2d25d397fb2dcc49f02069633849d7bfe0bbc2691c4858986124b00880bdc',
    data: '2026-11-16 20:12',
    de: [W.op],
    para: [{ endereco: W.balcao, valor: 2.5 }],
    nota: 'Mesmo dia em que o anúncio do Balcão virou VENDIDO.',
  },
  {
    hash: 'aeeb2c1b7387e5061fc73d3142cfec594886a3535a5616eb0769e9ce0c0dffbe',
    data: '2026-11-16 23:37',
    de: [W.balcao],
    para: [{ endereco: W.insider, valor: 0.4 }],
    nota: 'Três horas depois de receber, o vendedor repassa uma fração. Comissão de fornecedor.',
  },
  {
    hash: '50262cecc905fea92751af7e2f5f504ab4d9d9846c227a8485dbdc7a652f2b35',
    data: '2026-11-17 10:02',
    de: [W.insider],
    para: [{ endereco: W.cfDeposito, valor: 0.4 }],
    nota: 'Depósito na CambioFácil. Rótulo da exchange (KYC): W. S******, Osasco/SP.',
  },
  {
    hash: '754efacf78d548129814582cfd120d70ac90f8527811dd363abbdf7905e2c7cd',
    data: '2026-11-17 10:40',
    de: [W.cfDeposito],
    para: [{ endereco: W.cfQuente, valor: 0.4 }],
    nota: 'Varredura interna da exchange (depósito para carteira quente).',
  },
];

function montar(endereco: string, rotulo?: string, fixo?: { saldo: number; recebido: number }): Carteira {
  const txs = TXS.filter((t) => t.de.includes(endereco) || t.para.some((p) => p.endereco === endereco)).sort((a, b) =>
    b.data.localeCompare(a.data),
  );
  const recebido = txs.reduce((s, t) => s + t.para.filter((p) => p.endereco === endereco).reduce((x, p) => x + p.valor, 0), 0);
  const enviado = txs
    .filter((t) => t.de.includes(endereco))
    .reduce((s, t) => s + t.para.filter((p) => p.endereco !== endereco).reduce((x, p) => x + p.valor, 0), 0);
  const r = (n: number) => Math.round(n * 1e8) / 1e8;
  return {
    endereco,
    rotulo,
    saldo: fixo?.saldo ?? r(Math.max(0, recebido - enviado)),
    recebido: fixo?.recebido ?? r(recebido),
    txs,
  };
}

const carteiras: Record<string, Carteira> = {};
for (const c of [
  montar(W.resgate, 'Publicada no site de vazamento do Maré Baixa (pagamento de resgate)'),
  montar(W.cafe, 'Citada em README público: "me pague um café"'),
  montar(W.op),
  montar(W.balcao, 'Aparece em anúncio no mercado Balcão (pagamento)'),
  montar(W.insider, 'Deposita na CambioFácil (KYC: W. S******, Osasco/SP)'),
  montar(W.otavio, 'Recebe saques da CambioFácil (KYC: O. P**** R***, São Paulo/SP)'),
  montar(W.cfQuente, 'Exchange: CambioFácil (carteira quente). Mostrando só transações ligadas ao caso.', { saldo: 412.77318, recebido: 98213.4471 }),
  montar(W.cfDeposito, 'Exchange: CambioFácil (endereço de depósito de cliente)'),
  montar(W.farmacia),
  montar(W.gorjeta1),
  montar(W.gorjeta2),
  montar(W.clienteBalcao),
  montar(W.mistura, 'Heurística: serviço de mistura (coinjoin). Confiança média.', { saldo: 61.0042, recebido: 18890.3311 }),
  montar(W.outraExchange, 'Exchange: BitPraça (carteira quente). Mostrando só transações ligadas ao caso.', { saldo: 230.1, recebido: 51022.9 }),
]) {
  carteiras[c.endereco] = c;
}

// ---------------------------------------------------------------------------
// WHOIS / RDAP (texto cru, como sai do terminal)
// ---------------------------------------------------------------------------
const whois: Record<string, string> = {
  'megalar.exemplo': `Domain Name: MEGALAR.EXEMPLO
Registry Domain ID: 2001EX-0042117
Registrar WHOIS Server: whois.registra-ja.exemplo
Registrar URL: https://registra-ja.exemplo
Updated Date: 2026-03-02T10:14:22Z
Creation Date: 2001-05-17T00:00:00Z
Registry Expiry Date: 2031-05-17T00:00:00Z
Registrar: Registra Já Domínios Ltda
Registrar Abuse Contact Email: abuso@registra-ja.exemplo
Domain Status: clientTransferProhibited
Domain Status: clientDeleteProhibited
Registrant Organization: MegaLar Comércio de Materiais para Casa S.A.
Registrant State/Province: SP
Registrant Country: BR
Registrant Email: dominios@megalar.exemplo
Admin Email: dominios@megalar.exemplo
Tech Email: noc@megalar.exemplo
Name Server: NS1.MEGALAR.EXEMPLO
Name Server: NS2.MEGALAR.EXEMPLO
DNSSEC: signedDelegation
>>> Last update of WHOIS database: 2026-11-27T06:00:00Z <<<`,

  'escudoprado.exemplo': `Domain Name: ESCUDOPRADO.EXEMPLO
Registry Domain ID: 2026EX-0918334
Registrar WHOIS Server: whois.dominio-barato.exemplo
Registrar URL: https://dominio-barato.exemplo
Updated Date: 2026-05-30T19:02:41Z
Creation Date: 2026-05-28T22:47:10Z
Registry Expiry Date: 2027-05-28T22:47:10Z
Registrar: Domínio Barato Hospedagem ME
Registrar Abuse Contact Email: abuse@dominio-barato.exemplo
Domain Status: ok
Registrant Name: Otavio Prado Reis
Registrant Organization: Escudo Prado Consultoria em Seguranca da Informacao
Registrant Street: Av. Brigadeiro Faria Lima, 3900, cj 1201
Registrant City: Sao Paulo
Registrant State/Province: SP
Registrant Postal Code: 04538-132
Registrant Country: BR
Registrant Phone: +55.11900001952
Registrant Email: oprado.reis@correio.exemplo
Admin Name: Otavio Prado Reis
Admin Email: oprado.reis@correio.exemplo
Tech Email: oprado.reis@correio.exemplo
Name Server: NS1.NUVEMPARDA.EXEMPLO
Name Server: NS2.NUVEMPARDA.EXEMPLO
DNSSEC: unsigned
% Privacy service: NÃO CONTRATADO (economizou R$ 29,90 por ano)
>>> Last update of WHOIS database: 2026-11-27T06:00:00Z <<<`,

  'marebaixa-imprensa.exemplo': `Domain Name: MAREBAIXA-IMPRENSA.EXEMPLO
Registry Domain ID: 2026EX-1177402
Registrar WHOIS Server: whois.dominio-barato.exemplo
Registrar URL: https://dominio-barato.exemplo
Updated Date: 2026-11-20T23:58:03Z
Creation Date: 2026-11-20T23:41:19Z
Registry Expiry Date: 2027-11-20T23:41:19Z
Registrar: Domínio Barato Hospedagem ME
Registrar Abuse Contact Email: abuse@dominio-barato.exemplo
Domain Status: clientTransferProhibited
Registrant Name: REDACTED FOR PRIVACY
Registrant Organization: Privacidade Garantida Proxy Services
Registrant Street: REDACTED FOR PRIVACY
Registrant City: REDACTED FOR PRIVACY
Registrant Country: IS
Registrant Email: Selecione "contatar o titular" em https://dominio-barato.exemplo/whois
Name Server: NS1.NUVEMPARDA.EXEMPLO
Name Server: NS2.NUVEMPARDA.EXEMPLO
DNSSEC: unsigned
>>> Last update of WHOIS database: 2026-11-27T06:00:00Z <<<`,

  'correio.exemplo': `Domain Name: CORREIO.EXEMPLO
Registry Domain ID: 1998EX-0000311
Creation Date: 1998-02-11T00:00:00Z
Registry Expiry Date: 2030-02-11T00:00:00Z
Registrar: Registra Já Domínios Ltda
Registrant Organization: Correio Livre Serviços de Internet Ltda
Registrant Country: BR
Registrant Email: hostmaster@correio.exemplo
Name Server: NS1.CORREIO.EXEMPLO
Name Server: NS2.CORREIO.EXEMPLO
DNSSEC: signedDelegation
% Provedor de e-mail gratuito. Milhões de contas. Não, eles não vão te passar
% quem é o titular de uma conta sem ordem judicial (Marco Civil, art. 10 e 22).`,

  'lupaacida.exemplo': `Domain Name: LUPAACIDA.EXEMPLO
Registry Domain ID: 2015EX-0388190
Creation Date: 2015-08-03T13:20:00Z
Registry Expiry Date: 2027-08-03T13:20:00Z
Registrar: Registra Já Domínios Ltda
Registrant Organization: Lupa Acida Inteligencia Ltda
Registrant City: Curitiba
Registrant State/Province: PR
Registrant Country: BR
Registrant Email: REDACTED FOR PRIVACY
Name Server: NS1.REGISTRA-JA.EXEMPLO
Name Server: NS2.REGISTRA-JA.EXEMPLO
DNSSEC: signedDelegation
% Sim, a gente contratou privacidade. Casa de ferreiro, espeto de inox.`,

  'piu.exemplo': `Domain Name: PIU.EXEMPLO
Creation Date: 2006-03-21T00:00:00Z
Registrar: MarcaSegura Registros Corporativos
Registrant Organization: Piu Plataformas Sociais Inc.
Registrant Country: US
Domain Status: serverDeleteProhibited, serverTransferProhibited, serverUpdateProhibited
Name Server: NS1.PIU.EXEMPLO
Name Server: NS2.PIU.EXEMPLO`,

  'codigohub.exemplo': `Domain Name: CODIGOHUB.EXEMPLO
Creation Date: 2007-10-09T00:00:00Z
Registrar: MarcaSegura Registros Corporativos
Registrant Organization: CodigoHub Inc.
Registrant Country: US
Domain Status: serverTransferProhibited
Name Server: NS1.CODIGOHUB.EXEMPLO`,

  'cambiofacil.exemplo': `Domain Name: CAMBIOFACIL.EXEMPLO
Creation Date: 2018-01-15T00:00:00Z
Registry Expiry Date: 2028-01-15T00:00:00Z
Registrar: Registra Já Domínios Ltda
Registrant Organization: CambioFacil Intermediacao de Ativos Virtuais Ltda
Registrant City: Sao Paulo
Registrant Country: BR
Registrant Email: compliance@cambiofacil.exemplo
Name Server: NS1.CAMBIOFACIL.EXEMPLO
% Exchange com KYC. Para dados de titular, envie ofício pelo canal de compliance.`,

  'farejador.exemplo': `Domain Name: FAREJADOR.EXEMPLO
Creation Date: 1999-09-15T00:00:00Z
Registrar: MarcaSegura Registros Corporativos
Registrant Organization: Farejador Busca Ltda
Registrant Country: BR
Name Server: NS1.FAREJADOR.EXEMPLO`,

  'nuvemparda.exemplo': `Domain Name: NUVEMPARDA.EXEMPLO
Creation Date: 2012-04-02T00:00:00Z
Registrar: Domínio Barato Hospedagem ME
Registrant Organization: NuvemParda VPS e Hospedagem Ltda
Registrant Country: BR
Registrant Email: abuse@nuvemparda.exemplo
% VPS a partir de R$ 19,90. Aceita cartão, Pix e desculpas.`,

  // RDAP de IPs
  '198.51.100.23': `{
  "objectClassName": "ip network",
  "handle": "NET-198-51-100-0-MGL",
  "startAddress": "198.51.100.0",
  "endAddress": "198.51.100.63",
  "ipVersion": "v4",
  "name": "MEGALAR-DMZ-LEGADO",
  "type": "ASSIGNMENT",
  "country": "BR",
  "status": ["active"],
  "entities": [
    { "roles": ["registrant"], "vcard": { "fn": "MegaLar Comercio de Materiais para Casa S.A.", "adr": "Barueri, SP, BR" } },
    { "roles": ["abuse"], "vcard": { "email": "noc@megalar.exemplo" } }
  ],
  "events": [
    { "eventAction": "registration", "eventDate": "2015-02-10T00:00:00Z" },
    { "eventAction": "last changed", "eventDate": "2019-07-30T00:00:00Z" }
  ],
  "remarks": [{ "description": ["Bloco da DMZ antiga. Ultima alteracao em 2019. Ninguem mexe, ninguem lembra."] }]
}`,

  '198.51.100.10': `{
  "objectClassName": "ip network",
  "handle": "NET-198-51-100-0-MGL",
  "startAddress": "198.51.100.0",
  "endAddress": "198.51.100.63",
  "name": "MEGALAR-DMZ-LEGADO",
  "country": "BR",
  "entities": [{ "roles": ["registrant"], "vcard": { "fn": "MegaLar Comercio de Materiais para Casa S.A." } }]
}`,

  '198.51.100.77': `{
  "objectClassName": "ip network",
  "handle": "NET-198-51-100-64-NVP",
  "startAddress": "198.51.100.64",
  "endAddress": "198.51.100.127",
  "ipVersion": "v4",
  "name": "NUVEMPARDA-VPS-03",
  "type": "REASSIGNMENT",
  "country": "BR",
  "entities": [
    { "roles": ["registrant"], "vcard": { "fn": "NuvemParda VPS e Hospedagem Ltda", "adr": "Sao Paulo, SP, BR" } },
    { "roles": ["abuse"], "vcard": { "email": "abuse@nuvemparda.exemplo" } }
  ],
  "remarks": [{ "description": ["VPS compartilhada por clientes. Um IP, varios sites."] }]
}`,

  '203.0.113.41': `{
  "objectClassName": "ip network",
  "handle": "NET-203-0-113-0-FJV",
  "startAddress": "203.0.113.0",
  "endAddress": "203.0.113.63",
  "ipVersion": "v4",
  "name": "FIBRAJOINVILLE-RES-POOL",
  "type": "REASSIGNMENT",
  "country": "BR",
  "entities": [
    { "roles": ["registrant"], "vcard": { "fn": "Fibra Joinvillense Telecom Ltda", "adr": "Joinville, SC, BR" } },
    { "roles": ["abuse"], "vcard": { "email": "abuse@fibrajoinville.exemplo" } }
  ],
  "remarks": [{ "description": ["Pool residencial com IP dinamico. Titular do acesso so com ordem judicial (Marco Civil, art. 10)."] }]
}`,

  '203.0.113.66': `{
  "objectClassName": "ip network",
  "handle": "NET-203-0-113-64-OFF",
  "startAddress": "203.0.113.64",
  "endAddress": "203.0.113.127",
  "ipVersion": "v4",
  "name": "OFFSHORE-ESTAVEL-HOSTING",
  "type": "ALLOCATION",
  "country": "SC",
  "entities": [
    { "roles": ["registrant"], "vcard": { "fn": "Estavel Offshore Hosting LLC", "adr": "Victoria, SC" } },
    { "roles": ["abuse"], "vcard": { "email": "abuse@estavel-offshore.exemplo" } }
  ],
  "remarks": [{ "description": ["Ignoramos pedidos de abuso com muito carinho."] }]
}`,

  '192.0.2.80': `{
  "objectClassName": "ip network",
  "handle": "NET-192-0-2-0-DBH",
  "startAddress": "192.0.2.0",
  "endAddress": "192.0.2.255",
  "name": "DOMINIOBARATO-HOSPEDAGEM-COMPARTILHADA",
  "country": "BR",
  "entities": [{ "roles": ["registrant"], "vcard": { "fn": "Dominio Barato Hospedagem ME" } }]
}`,
};

// ---------------------------------------------------------------------------
// Certificados (registro público de transparência)
// ---------------------------------------------------------------------------
const CA_PAGA = 'C=BR, O=Carimbo Global, CN=Carimbo Global TLS RSA CA 2018';
const CA_ACME = 'C=US, O=Selo Livre, CN=SL R11';
const CA_ACME_ANT = 'C=US, O=Selo Livre, CN=SL R3';

function renovacoesVpnOld(): CertificadoMap[string] {
  const lista: CertificadoMap[string] = [
    { id: '1874402219', emissor: CA_PAGA, emitido: '2019-08-12', expira: '2020-08-12', nomes: ['vpn-old.megalar.exemplo'] },
    { id: '3122985147', emissor: CA_PAGA, emitido: '2020-08-03', expira: '2021-08-03', nomes: ['vpn-old.megalar.exemplo'] },
    { id: '4870021336', emissor: CA_PAGA, emitido: '2021-07-29', expira: '2022-07-29', nomes: ['vpn-old.megalar.exemplo'] },
  ];
  // A partir de 2022 o appliance passou a renovar sozinho via ACME, a cada ~60 dias.
  // Ninguém desligou, então ele continua renovando. Lealdade de cachorro.
  const datas = [
    ['2022-07-20', '2022-10-18'], ['2022-09-18', '2022-12-17'], ['2022-11-17', '2023-02-15'],
    ['2023-05-16', '2023-08-14'], ['2023-11-12', '2024-02-10'], ['2024-05-10', '2024-08-08'],
    ['2024-11-06', '2025-02-04'], ['2025-05-05', '2025-08-03'], ['2025-11-01', '2026-01-30'],
    ['2026-04-30', '2026-07-29'], ['2026-08-29', '2026-11-27'], ['2026-10-28', '2027-01-26'],
  ];
  let n = 7731004410;
  for (const [e, x] of datas) {
    n += 211337;
    lista.push({ id: String(n), emissor: e < '2024-03-01' ? CA_ACME_ANT : CA_ACME, emitido: e, expira: x, nomes: ['vpn-old.megalar.exemplo'] });
  }
  return lista;
}

const certImprensa: Certificado = {
  id: '15520390774',
  emissor: CA_ACME,
  emitido: '2026-11-21',
  expira: '2027-02-19',
  nomes: ['marebaixa-imprensa.exemplo', 'www.marebaixa-imprensa.exemplo', 'painel.escudoprado.exemplo'],
};

const certs: CertificadoMap = {
  'megalar.exemplo': [
    { id: '15499102231', emissor: CA_PAGA, emitido: '2026-03-01', expira: '2027-03-01', nomes: ['megalar.exemplo', '*.megalar.exemplo'] },
    { id: '12201877410', emissor: CA_PAGA, emitido: '2025-03-01', expira: '2026-03-01', nomes: ['megalar.exemplo', '*.megalar.exemplo'] },
    { id: '15410377002', emissor: CA_ACME, emitido: '2026-10-02', expira: '2026-12-31', nomes: ['vpn.megalar.exemplo'] },
    { id: '15302006618', emissor: CA_ACME, emitido: '2026-09-14', expira: '2026-12-13', nomes: ['sso.megalar.exemplo', 'b2b.megalar.exemplo'] },
    { id: '15287713050', emissor: CA_ACME, emitido: '2026-09-01', expira: '2026-11-30', nomes: ['cybermonday.megalar.exemplo'] },
    { id: '9902817744', emissor: CA_ACME, emitido: '2024-01-10', expira: '2024-04-09', nomes: ['homolog-checkout.megalar.exemplo'] },
    ...renovacoesVpnOld(),
  ],
  'marebaixa-imprensa.exemplo': [certImprensa],
  'escudoprado.exemplo': [
    { id: '15388120045', emissor: CA_ACME, emitido: '2026-10-20', expira: '2027-01-18', nomes: ['escudoprado.exemplo', 'www.escudoprado.exemplo'] },
    { id: '14010332761', emissor: CA_ACME, emitido: '2026-06-02', expira: '2026-08-31', nomes: ['escudoprado.exemplo', 'www.escudoprado.exemplo', 'painel.escudoprado.exemplo'] },
    certImprensa,
  ],
  'lupaacida.exemplo': [
    { id: '15199002811', emissor: CA_ACME, emitido: '2026-09-05', expira: '2026-12-04', nomes: ['lupaacida.exemplo', 'www.lupaacida.exemplo', 'cofre.lupaacida.exemplo'] },
  ],
};

// ---------------------------------------------------------------------------
// DNS passivo
// ---------------------------------------------------------------------------
const dns: Record<string, RegistroDNS[]> = {
  'vpn-old.megalar.exemplo': [
    { nome: 'vpn-old.megalar.exemplo', tipo: 'A', valor: '198.51.100.23', primeiro: '2019-08-10', ultimo: '2026-11-26' },
    { nome: 'vpn-old.megalar.exemplo', tipo: 'A', valor: '198.51.100.22', primeiro: '2019-08-01', ultimo: '2019-08-09' },
  ],
  'megalar.exemplo': [
    { nome: 'megalar.exemplo', tipo: 'A', valor: '192.0.2.10', primeiro: '2018-04-02', ultimo: '2026-11-26' },
    { nome: 'www.megalar.exemplo', tipo: 'CNAME', valor: 'megalar.exemplo', primeiro: '2018-04-02', ultimo: '2026-11-26' },
    { nome: 'megalar.exemplo', tipo: 'MX', valor: '10 mx1.megalar.exemplo', primeiro: '2016-01-11', ultimo: '2026-11-26' },
    { nome: 'megalar.exemplo', tipo: 'NS', valor: 'ns1.megalar.exemplo', primeiro: '2012-07-01', ultimo: '2026-11-26' },
    { nome: 'megalar.exemplo', tipo: 'TXT', valor: 'v=spf1 include:_spf.megalar.exemplo ~all', primeiro: '2017-03-20', ultimo: '2026-11-26' },
    { nome: 'vpn.megalar.exemplo', tipo: 'A', valor: '198.51.100.10', primeiro: '2025-04-14', ultimo: '2026-11-26' },
    { nome: 'vpn-old.megalar.exemplo', tipo: 'A', valor: '198.51.100.23', primeiro: '2019-08-10', ultimo: '2026-11-26' },
    { nome: 'sso.megalar.exemplo', tipo: 'A', valor: '198.51.100.14', primeiro: '2024-02-19', ultimo: '2026-11-26' },
    { nome: 'cybermonday.megalar.exemplo', tipo: 'CNAME', valor: 'megalar.exemplo', primeiro: '2026-09-01', ultimo: '2026-11-26' },
    { nome: 'homolog-checkout.megalar.exemplo', tipo: 'A', valor: '198.51.100.31', primeiro: '2024-01-09', ultimo: '2024-04-02' },
  ],
  'marebaixa-imprensa.exemplo': [
    { nome: 'marebaixa-imprensa.exemplo', tipo: 'A', valor: '198.51.100.77', primeiro: '2026-11-20', ultimo: '2026-11-26' },
    { nome: 'marebaixa-imprensa.exemplo', tipo: 'NS', valor: 'ns1.nuvemparda.exemplo', primeiro: '2026-11-20', ultimo: '2026-11-26' },
  ],
  'painel.escudoprado.exemplo': [
    { nome: 'painel.escudoprado.exemplo', tipo: 'A', valor: '198.51.100.77', primeiro: '2026-06-02', ultimo: '2026-11-26' },
  ],
  'escudoprado.exemplo': [
    { nome: 'escudoprado.exemplo', tipo: 'A', valor: '192.0.2.80', primeiro: '2026-05-29', ultimo: '2026-11-26' },
    { nome: 'escudoprado.exemplo', tipo: 'MX', valor: '10 mx.dominio-barato.exemplo', primeiro: '2026-05-29', ultimo: '2026-11-26' },
    { nome: 'escudoprado.exemplo', tipo: 'NS', valor: 'ns1.nuvemparda.exemplo', primeiro: '2026-05-29', ultimo: '2026-11-26' },
    { nome: 'painel.escudoprado.exemplo', tipo: 'A', valor: '198.51.100.77', primeiro: '2026-06-02', ultimo: '2026-11-26' },
  ],
  'lupaacida.exemplo': [
    { nome: 'lupaacida.exemplo', tipo: 'A', valor: '192.0.2.150', primeiro: '2015-08-04', ultimo: '2026-11-26' },
    { nome: 'cofre.lupaacida.exemplo', tipo: 'A', valor: '192.0.2.151', primeiro: '2021-02-01', ultimo: '2026-11-26' },
  ],
};

// ---------------------------------------------------------------------------
// Arquivo do Tempo (capturas históricas)
// ---------------------------------------------------------------------------
const wayback: Record<string, CapturaWayback[]> = {
  'piu.exemplo/tblemes': [
    {
      data: '2026-06-14 11:20',
      conteudo: `Thiago L (@tblemes)
dev. café. código. 🐙  ·  SC  ·  83 seguidores

[post] alguém mais acha que regex é um idioma que a gente finge que fala?
[post] subi uma lib de scraping no codigohub.exemplo/tblemes/rede-de-arrasto, aceito PR e café
[post] slk o deploy de sexta é um esporte radical`,
    },
    {
      data: '2026-11-21 03:12',
      conteudo: `Thiago L (@tblemes)
dev. café. código. 🐙  ·  SC  ·  97 seguidores

[post · 20 nov 2026, 21:13] semana que vem vai ser histórica kkkkj 🌊
    2 respostas · 1 repost · 9 curtidas
    > @luaribeiro: vai pedir a Jé em casamento?? 👀
    > @tblemes: kkkkj quase isso

[post · 18 nov 2026] pq msm que todo projeto vira legado no dia seguinte
[post · 02 nov 2026] café nº 4 do dia e o bug continua lá, me olhando`,
    },
    {
      data: '2026-11-27 12:05',
      conteudo: `Thiago L (@tblemes)
dev. café. código. 🐙  ·  SC  ·  97 seguidores

[post · 18 nov 2026] pq msm que todo projeto vira legado no dia seguinte
[post · 02 nov 2026] café nº 4 do dia e o bug continua lá, me olhando

(O post de 20/11 não está mais aqui. Apagar depois que alguém arquivou é tipo pedir pra esquecerem que você falou.)`,
    },
  ],
  'megalar.exemplo/trabalhe-conosco': [
    {
      data: '2025-07-02 09:40',
      conteudo: `MegaLar | Trabalhe conosco
Vagas abertas:
· Vendedor(a) de loja (várias cidades)
· Analista de Infraestrutura Pleno
  Requisitos: Active Directory, backup, VPN SSL FortiGuarda (appliance legado), plantão em datas comerciais.
  Diferencial: paciência com sistema de 2019.`,
    },
    {
      data: '2026-10-20 15:02',
      conteudo: `MegaLar | Trabalhe conosco
Vagas abertas:
· Operador(a) de caixa temporário (Black Friday e Cyber Monday)
· Analista de Infraestrutura (migração de VPN legada)
  Atividades: concluir a migração da VPN SSL antiga para a nova plataforma com MFA; descomissionar appliance legado; revisar contas de serviço.
  Início imediato. (Imediato desde 2025.)`,
    },
  ],
  'megalar.exemplo': [
    {
      data: '2026-11-01 08:00',
      conteudo: `MegaLar: tudo para sua casa, do tijolo ao abajur
Black Friday chegando: até 70% OFF em pisos, tintas e ferramentas.
Rodapé: Segurança | Trabalhe conosco | Lojas (1.200 no Brasil)`,
    },
    {
      data: '2026-11-25 22:10',
      conteudo: `MegaLar: CYBER MONDAY 30/11
Contagem regressiva para a maior promoção do ano. Site e lojas prontos para o pico.
"Nossa infraestrutura está blindada." (Comunicado do time de tecnologia)`,
    },
  ],
  'vpn-old.megalar.exemplo': [
    {
      data: '2021-02-11 04:22',
      conteudo: `FortiGuarda SSL VPN
Portal de acesso remoto · MegaLar
Usuário: [          ]  Senha: [          ]  [Entrar]
firmware 5.6.3 (2019)`,
    },
    {
      data: '2026-09-03 01:15',
      conteudo: `FortiGuarda SSL VPN
Portal de acesso remoto · MegaLar
Usuário: [          ]  Senha: [          ]  [Entrar]
firmware 5.6.3 (2019)
(Mesma tela, mesmo firmware. Em sete anos, nem o favicon mudou.)`,
    },
  ],
  'escudoprado.exemplo': [
    {
      data: '2026-06-05 10:00',
      conteudo: `Escudo Prado Consultoria
Em breve. Resposta a incidentes para quem não pode parar.`,
    },
    {
      data: '2026-11-11 19:30',
      conteudo: `Escudo Prado Consultoria
NOVO: Plantão Cyber Monday. Resposta a incidentes em até 4 horas, especialistas em varejo.
"Os grandes ataques ao varejo vão começar pela VPN legada." (Otávio Prado Reis, fundador)
Área do cliente: painel.escudoprado.exemplo`,
    },
  ],
  'marebaixa-imprensa.exemplo': [
    {
      data: '2026-11-21 00:30',
      conteudo: `Index of /
  ../
  kit-imprensa/            21-Nov-2026 00:12    -
  logo_mare_baixa.svg      21-Nov-2026 00:14    4.1K
Apache Server at marebaixa-imprensa.exemplo Port 443
(Alguém esqueceu de colocar o index.html. Criminoso também tem segunda-feira.)`,
    },
    {
      data: '2026-11-27 07:00',
      conteudo: `Maré Baixa | Sala de Imprensa
Kit para jornalistas, comunicados oficiais, FAQ.
maré baixa, peixe na rede.`,
    },
  ],
  'codigohub.exemplo/tblemes/rede-de-arrasto': [
    {
      data: '2025-11-02 13:00',
      conteudo: `tblemes / rede-de-arrasto
README.md
# rede-de-arrasto
Scraper acadêmico em Python para coleta de dados públicos. Uso educacional. 🐙
maré baixa, peixe na rede.
Gostou? Me pague um café: bc1qcafem6xgf8jgdyatwjudas3sqw9qe90h32s3er`,
    },
  ],
  'piu.exemplo/kraken_ce': [
    {
      data: '2024-03-01 20:00',
      conteudo: `Kraken_CE (@Kraken_CE)
streamer de Fortaleza 🌵 jogo ruim, risada boa · conta criada em fevereiro de 2024 · 1.204 seguidores
[post] primeira live no TikTaque hoje às 21h, bora?`,
    },
  ],
};

// ---------------------------------------------------------------------------
// Enumeração de usuário: sites fora das redes do jogo
// ---------------------------------------------------------------------------
const usuariosExtra: Record<string, { site: string; url: string }[]> = {
  'kr4k3n_br': [
    { site: 'ForumGamer (arquivado)', url: 'forumgamer.exemplo/membro/kr4k3n_br' },
    { site: 'Vaporzinho (jogos)', url: 'vaporzinho.exemplo/id/kr4k3n_br' },
  ],
  tblemes: [
    { site: 'PyPacotes', url: 'pypacotes.exemplo/user/tblemes' },
    { site: 'PerguntaDev', url: 'perguntadev.exemplo/users/tblemes' },
    { site: 'Freela.exemplo', url: 'freela.exemplo/perfil/tblemes' },
  ],
  'thi.lemes': [{ site: 'Pinzeira', url: 'pinzeira.exemplo/thi.lemes' }],
  tlemes: [{ site: 'Vaporzinho (jogos)', url: 'vaporzinho.exemplo/id/tlemes' }],
  kraken_ce: [
    { site: 'TransmiteJá', url: 'transmiteja.exemplo/kraken_ce' },
    { site: 'Vaporzinho (jogos)', url: 'vaporzinho.exemplo/id/kraken_ce' },
  ],
  kraken: [
    { site: 'Vaporzinho (jogos)', url: 'vaporzinho.exemplo/id/kraken' },
    { site: 'Pinzeira', url: 'pinzeira.exemplo/kraken' },
    { site: 'ForumGamer (arquivado)', url: 'forumgamer.exemplo/membro/kraken' },
    { site: 'MúsicaNuvem', url: 'musicanuvem.exemplo/kraken' },
  ],
  wsaraiva: [{ site: 'FórumDaMoto', url: 'forumdamoto.exemplo/u/wsaraiva' }],
  siri_stress: [{ site: 'Vaporzinho (jogos)', url: 'vaporzinho.exemplo/id/siri_stress' }],
  otavioprado: [{ site: 'Palestrantes.exemplo', url: 'palestrantes.exemplo/otavioprado' }],
};

// ---------------------------------------------------------------------------
// Vazamentos (campos sensíveis já mascarados; minimização)
// ---------------------------------------------------------------------------
const forumGamer: Vazamento = {
  base: 'ForumGamer',
  data: '2019-06',
  campos: {
    usuario: 'kr4k3n_br',
    email: 'thiago.lemes.dev@correio.exemplo',
    ip_cadastro: '203.0.113.41',
    geo_ip: 'Joinville/SC, BR',
    cadastro: '2019-01-22',
    senha: '[hash bcrypt omitido]',
  },
};

const vazamentos: Record<string, Vazamento[]> = {
  'thiago.lemes.dev@correio.exemplo': [
    forumGamer,
    {
      base: 'PedeJá Delivery',
      data: '2022-03',
      campos: { nome: 'Thiago B*** L****', email: 'thiago.lemes.dev@correio.exemplo', telefone: '(47) 9 0000-****', cidade: 'Joinville/SC' },
    },
    {
      base: 'CursoDev Online',
      data: '2023-10',
      campos: { nome: 'Thiago L****', email: 'thiago.lemes.dev@correio.exemplo', usuario: 'tblemes', senha: '[texto puro, omitido]' },
    },
  ],
  'kr4k3n_br': [forumGamer],
  tblemes: [
    {
      base: 'CursoDev Online',
      data: '2023-10',
      campos: { nome: 'Thiago L****', email: 'thiago.lemes.dev@correio.exemplo', usuario: 'tblemes', senha: '[texto puro, omitido]' },
    },
  ],
  kraken_ce: [
    {
      base: 'StreamFãs',
      data: '2025-04',
      campos: { usuario: 'kraken_ce', email: 'chico.holanda.lives@correio.exemplo', cadastro: '2024-02-10', geo_ip: 'Fortaleza/CE, BR', ip_cadastro: '192.0.2.188' },
    },
  ],
  kraken: [
    { base: 'ForumGamer', data: '2019-06', campos: { usuario: 'kraken', email: 'krakenzao@correio.exemplo', geo_ip: 'Porto Alegre/RS, BR' } },
    { base: 'PedeJá Delivery', data: '2022-03', campos: { usuario: 'kraken', email: 'kraken.lanches@correio.exemplo', cidade: 'Recife/PE' } },
    { base: 'Combolist sem origem', data: '2024-08', campos: { usuario: 'kraken', email: 'kraken1987@correio.exemplo', senha: '[omitido]', nota: 'lista agregada, baixa confiabilidade' } },
  ],
  'wellington.saraiva@correio.exemplo': [
    {
      base: 'ClubeVantagens Varejo',
      data: '2022-11',
      campos: { nome: 'Wellington S******', email: 'wellington.saraiva@correio.exemplo', cpf: '***.482.***-**', cidade: 'Osasco/SP', telefone: '(11) 9 0000-****' },
    },
  ],
  'wsaraiva@megalar.exemplo': [
    {
      base: 'Combolist corporativa (credential stuffing)',
      data: '2024-05',
      campos: { email: 'wsaraiva@megalar.exemplo', senha: '[omitido]', nota: 'credencial antiga em lista agregada; não confirma uso atual' },
    },
  ],
  wsaraiva: [
    {
      base: 'FórumDaMoto',
      data: '2021-01',
      campos: { usuario: 'wsaraiva', email: 'wellington.saraiva@correio.exemplo', cidade: 'Osasco/SP' },
    },
  ],
  'debora.nunes@correio.exemplo': [
    {
      base: 'LojinhaFit',
      data: '2021-07',
      campos: { nome: 'Débora N****', email: 'debora.nunes@correio.exemplo', cidade: 'Barueri/SP', compras: '3 (legging, garrafa, arrependimento)' },
    },
  ],
  'oprado.reis@correio.exemplo': [
    {
      base: 'EventosTech Inscrições',
      data: '2023-09',
      campos: { nome: 'Otávio P**** R***', email: 'oprado.reis@correio.exemplo', empresa: 'MegaLar', cargo: 'CISO', telefone: '(11) 9 0000-****' },
    },
  ],
  siri_stress: [
    {
      base: 'Painel de stresser (apreendido)',
      data: '2025-12',
      campos: { usuario: 'siri_stress', email: 'kaiquem.dev@correio.exemplo', geo_ip: 'Campinas/SP, BR', plano: 'teste grátis' },
    },
  ],
};

// ---------------------------------------------------------------------------
// Hashes
// ---------------------------------------------------------------------------
const hashes: Record<string, InfoHash> = {
  cfd9c949536fb2720203230dd67480393d7ff587dff789e15d65100861c6f644: {
    nomes: ['mb_loader.exe', 'AtualizacaoFortiGuarda.exe', 'svchost_upd.exe'],
    deteccoes: '44/71',
    familia: 'Trojan.Loader.MareBaixa (rótulos variam: Loader.Generic, Downloader.Agent)',
    primeiroVisto: '2026-11-25 23:58 UTC',
    tipo: 'Win64 EXE (PE32+), 412 KB',
    notas:
      'Comportamento observado em sandbox: beacon HTTPS para 203.0.113.66:443 a cada 60 s; persistência por tarefa agendada (T1053.005); desativa cópias de sombra antes do payload (T1490). Strings em português ("peixe", "arrasto"). Assinatura digital inválida.',
  },
  '08e28137d860d45af5351ce18fe491bde6df6f756840338bad6803ac3a422692': {
    nomes: ['boleto_2via.pdf.exe'],
    deteccoes: '58/72',
    familia: 'Stealer.Commodity (golpe de boleto)',
    primeiroVisto: '2025-02-11 13:40 UTC',
    tipo: 'Win32 EXE',
    notas: 'Ruído clássico de varejo. Não tem relação com o Maré Baixa, só com a dupla extensão que nunca morre.',
  },
  '9001c05da8a994206fad8703618412b22c47a039eeb460a6c29580938cff54e2': {
    nomes: ['setup_cheat_v3.zip'],
    deteccoes: '12/70',
    familia: 'PUA.GameHack',
    primeiroVisto: '2021-03-15 02:10 UTC',
    tipo: 'ZIP',
    notas: 'Pacote de cheat de 2021. Detecção baixa e irrelevante para o caso; serve para lembrar que todo mundo começa em algum lugar.',
  },
};

// ---------------------------------------------------------------------------
// Farejador (buscador): chaves em minúsculas, sem acento; todas precisam estar na consulta
// ---------------------------------------------------------------------------
const busca: ResultadoBusca[] = [
  // MegaLar
  { chaves: ['megalar'], titulo: 'MegaLar: tudo para sua casa, do tijolo ao abajur', url: 'megalar.exemplo', trecho: 'Cyber Monday 30/11 com até 70% OFF. 1.200 lojas no Brasil. Compre online e retire na loja.' },
  { chaves: ['megalar', 'vaga'], titulo: 'Trabalhe conosco | MegaLar', url: 'megalar.exemplo/trabalhe-conosco', trecho: 'Analista de Infraestrutura (migração de VPN legada). Início imediato.' },
  { chaves: ['megalar', 'emprego'], titulo: 'Trabalhe conosco | MegaLar', url: 'megalar.exemplo/trabalhe-conosco', trecho: 'Vagas em lojas e no corporativo de Barueri/SP.' },
  { chaves: ['megalar', 'seguranca'], titulo: 'Segurança da informação | MegaLar', url: 'megalar.exemplo/seguranca', trecho: 'Divulgação responsável de vulnerabilidades e security.txt. A MegaLar leva sua segurança a sério.' },
  { chaves: ['megalar', 'vpn'], titulo: 'Ex-funcionários da MegaLar | Rostolivro', url: 'rostolivro.exemplo/grupos/megalar-ex-funcionarios', trecho: '"A VPN velha dos backups ainda funciona, ninguém desliga nada lá."' },
  { chaves: ['megalar', 'reclama'], titulo: 'r/MegaLar: funcionários e clientes desabafando', url: 'rabisco.exemplo/r/MegaLar', trecho: 'Escala de Black Friday, sistema caindo e RH que não responde.' },
  { chaves: ['megalar', 'conectain'], titulo: 'MegaLar | Página da empresa no ConectaIn', url: 'conectain.exemplo/empresa/megalar', trecho: 'Varejo de casa e construção. 1.200 lojas. 31 mil funcionários. Vagas abertas.' },
  { chaves: ['megalar', 'ransomware'], titulo: 'Grupo ameaça varejista às vésperas da Cyber Monday | Piu', url: 'piu.exemplo/busca?q=megalar ransomware', trecho: 'Jornalistas e pesquisadores comentam o anúncio no fórum Porão.' },
  { chaves: ['megalar', 'cyber monday'], titulo: 'MegaLar confirma Cyber Monday "maior da história"', url: 'megalar.exemplo', trecho: 'A empresa diz que "a infraestrutura está blindada". Boa sorte.' },
  // Maré Baixa
  { chaves: ['mare baixa'], titulo: 'Maré Baixa | Sala de Imprensa', url: 'marebaixa-imprensa.exemplo', trecho: 'Kit para jornalistas, comunicados oficiais e FAQ do grupo. Sim, eles têm FAQ.' },
  { chaves: ['mare baixa'], titulo: 'Maré Baixa (canal oficial) | Telegrama', url: 'telegrama.exemplo/s/marebaixa_oficial', trecho: 'Comunicados em português e em russo de tradutor automático.' },
  { chaves: ['mare baixa'], titulo: 'r/segurancainformacao: alguém sabe algo do Maré Baixa?', url: 'rabisco.exemplo/r/segurancainformacao', trecho: 'Discussão sobre o grupo, as vítimas antigas e o site de vazamento.' },
  { chaves: ['mare baixa', 'farmacia'], titulo: 'Farmácia Bom Preço confirma incidente cibernético', url: 'piu.exemplo/busca?q=farmácia bom preço', trecho: 'Em agosto, a rede de farmácias admitiu indisponibilidade e "pagamento a fornecedor de recuperação".' },
  { chaves: ['marebaixa'], titulo: 'marebaixa-imprensa.exemplo', url: 'marebaixa-imprensa.exemplo', trecho: 'Sala de imprensa do grupo. Domínio registrado em 20/11/2026.' },
  { chaves: ['ransomware', 'varejo'], titulo: 'Previsão: ransomware no varejo na Cyber Monday | ConectaIn', url: 'conectain.exemplo/busca?q=otávio prado ransomware', trecho: 'CISO publica previsão detalhada sobre ataque ao varejo brasileiro começando por VPN legada.' },
  // Kraken
  { chaves: ['kraken'], titulo: 'Kraken_CE (@Kraken_CE) | Piu', url: 'piu.exemplo/Kraken_CE', trecho: 'Streamer de Fortaleza 🌵. 31 mil seguidores. Live todo dia às 21h.' },
  { chaves: ['kraken'], titulo: 'kraken_ce | TikTaque', url: 'tiktaque.exemplo/@kraken_ce', trecho: 'Lives de jogo e muita risada. Conta criada em fevereiro de 2024.' },
  { chaves: ['kraken', 'hacker'], titulo: 'URGENTE: "hacker cearense" estaria por trás de ataque, diz perfil anônimo', url: 'piu.exemplo/busca?q=kraken hacker', trecho: 'Corrente sem fonte acusa streamer. Nenhum veículo confirma. A internet já condenou.' },
  { chaves: ['kraken', 'fortaleza'], titulo: 'r/Fortaleza: o Kraken é daqui?', url: 'rabisco.exemplo/r/Fortaleza', trecho: 'Thread acusa streamer local; um usuário lembra que ele estava em live.' },
  { chaves: ['kraken', 'preso'], titulo: 'Streamer "Kraken" é preso pela PF? Checamos: FALSO', url: 'piu.exemplo/busca?q=kraken preso', trecho: 'Montagem com logo de telejornal circula em grupos. Não houve prisão.' },
  { chaves: ['kr4k3n'], titulo: 'kr4k3n_br | perfil antigo em fórum de jogos', url: 'farejador.exemplo/?q=kr4k3n_br forumgamer', trecho: 'Resultado em cache de 2019. O fórum fechou depois de um vazamento de base.' },
  { chaves: ['kr4k3n', 'forumgamer'], titulo: 'ForumGamer vaza base de usuários (2019)', url: 'rabisco.exemplo/r/segurancainformacao', trecho: 'Base com e-mails, IPs de cadastro e hashes de senha circulou em fóruns em junho de 2019.' },
  // Escudo Prado / Otávio
  { chaves: ['escudo prado'], titulo: 'Escudo Prado Consultoria | Resposta a incidentes', url: 'escudoprado.exemplo', trecho: 'Resposta a incidentes em até 4 horas. Especialistas em varejo. Plantão Cyber Monday.' },
  { chaves: ['escudoprado'], titulo: 'escudoprado.exemplo', url: 'escudoprado.exemplo', trecho: 'Consultoria em segurança da informação. Área do cliente.' },
  { chaves: ['otavio prado'], titulo: 'Otávio Prado Reis | ConectaIn', url: 'conectain.exemplo/busca?q=otávio prado reis', trecho: 'CISO na MegaLar. Fundador da Escudo Prado Consultoria (projetos paralelos). Palestrante.' },
  { chaves: ['otavio prado'], titulo: 'Otávio Prado Reis (@verificado) | Piu', url: 'piu.exemplo/busca?q=otávio prado', trecho: 'Thought leader. Segurança é cultura. Opiniões são minhas (e da minha consultoria).' },
  { chaves: ['otavio', 'palestra'], titulo: 'Palestra: "O varejo vai sangrar" com Otávio Prado Reis', url: 'fotogra.exemplo/busca?q=otávio prado', trecho: 'Fotos do evento. Plateia cheia, slide com uma onda gigante.' },
  { chaves: ['ciso', 'megalar'], titulo: 'CISO da MegaLar fala sobre preparação para datas comerciais', url: 'conectain.exemplo/busca?q=ciso megalar', trecho: '"Quem não investe em resposta a incidentes vai investir em resgate."' },
  // Wellington
  { chaves: ['wellington saraiva'], titulo: 'Wellington Saraiva | ConectaIn', url: 'conectain.exemplo/busca?q=wellington saraiva', trecho: 'Analista de Infraestrutura Sênior na MegaLar. Active Directory, VPN, backup.' },
  { chaves: ['wellington saraiva'], titulo: 'Wellington Saraiva | Fotogrã', url: 'fotogra.exemplo/busca?q=wellington saraiva', trecho: 'Fotos de família, churrasco e, recentemente, uma moto zero.' },
  { chaves: ['wellington', 'moto'], titulo: 'Wellington Saraiva | Rostolivro', url: 'rostolivro.exemplo/busca?q=wellington saraiva', trecho: 'Tio Jorge comentou: "que moto é essa sobrinho, ganhou na loteria?"' },
  // Thiago
  { chaves: ['thiago lemes'], titulo: 'Thiago Lemes | ConectaIn', url: 'conectain.exemplo/busca?q=thiago lemes', trecho: 'Desenvolvedor freelancer. Python, scraping, automação. Joinville/SC.' },
  { chaves: ['tblemes'], titulo: 'tblemes | CódigoHub', url: 'codigohub.exemplo/tblemes', trecho: 'Repositórios públicos de um dev de Santa Catarina. 🐙' },
  { chaves: ['tblemes'], titulo: 'Thiago L (@tblemes) | Piu', url: 'piu.exemplo/tblemes', trecho: 'dev. café. código. 🐙' },
  { chaves: ['thiago bastos lemes'], titulo: 'Meu filho Thiago Bastos Lemes... | Rostolivro', url: 'rostolivro.exemplo/busca?q=thiago bastos lemes', trecho: 'Mãe orgulhosa conta que o filho "trabalha com segurança de computador".' },
  { chaves: ['rede-de-arrasto'], titulo: 'tblemes/rede-de-arrasto | CódigoHub', url: 'codigohub.exemplo/tblemes/rede-de-arrasto', trecho: 'Scraper acadêmico em Python. "maré baixa, peixe na rede."' },
  { chaves: ['rede de arrasto'], titulo: 'tblemes/rede-de-arrasto | CódigoHub', url: 'codigohub.exemplo/tblemes/rede-de-arrasto', trecho: 'Scraper acadêmico em Python. Aceita PR e café.' },
  { chaves: ['peixe na rede'], titulo: 'tblemes/rede-de-arrasto: README', url: 'codigohub.exemplo/tblemes/rede-de-arrasto', trecho: '... coleta de dados públicos. maré baixa, peixe na rede. Me pague um café ...' },
  { chaves: ['peixeboi'], titulo: 'Peixe Boi Cheats | convite do Discórdia', url: 'discordia.exemplo/convite/peixeboi', trecho: 'Servidor de 2021. O convite ainda funciona, como quase tudo que ninguém revisa.' },
  { chaves: ['thi.lemes'], titulo: 'thi.lemes | Fotogrã', url: 'fotogra.exemplo/thi.lemes', trecho: 'Poucos posts. Setup, café, Oktoberfest.' },
  // Mercado e IAB
  { chaves: ['0xbalcao'], titulo: 'balcaoacessos | Telegrama', url: 'telegrama.exemplo/s/balcaoacessos', trecho: 'Canal público de um vendedor de acessos. Prévia web disponível.' },
  { chaves: ['balcao', 'acesso'], titulo: 'Mercado Balcão: anúncio "varejo BR, 1.200 lojas"', url: 'rabisco.exemplo/r/segurancainformacao', trecho: 'Pesquisadores comentam anúncio de acesso inicial a varejista brasileiro em mercado .onion.' },
  { chaves: ['svc_vpn_backup'], titulo: 'Nenhum resultado público relevante para conta de serviço', url: 'farejador.exemplo/?q=svc_vpn_backup', trecho: 'Conta de serviço não costuma aparecer em busca. Quando aparece, é porque alguém colou onde não devia.' },
  { chaves: ['vpn-old'], titulo: 'vpn-old.megalar.exemplo', url: 'vpn-old.megalar.exemplo', trecho: 'FortiGuarda SSL VPN. Portal de acesso remoto. Firmware de 2019.' },
  { chaves: ['fortiguarda'], titulo: 'FortiGuarda SSL VPN 5.6: falhas antigas e appliances esquecidos', url: 'rabisco.exemplo/r/segurancainformacao', trecho: 'Versões sem suporte a MFA moderno ainda aparecem expostas na internet.' },
  // CambioFácil
  { chaves: ['cambiofacil'], titulo: 'CambioFácil | Compre e venda bitcoin com Pix', url: 'farejador.exemplo/?q=cambiofacil kyc', trecho: 'Exchange brasileira com KYC. Atende ofícios de autoridades pelo canal de compliance.' },
  { chaves: ['cambio facil'], titulo: 'CambioFácil | Compre e venda bitcoin com Pix', url: 'farejador.exemplo/?q=cambiofacil kyc', trecho: 'Exchange brasileira com KYC e taxa de 0,5%.' },
  // Siri
  { chaves: ['siri_stress'], titulo: 'u/siri_stress | Rabisco', url: 'rabisco.exemplo/u/siri_stress', trecho: 'Pergunta muito sobre redes. Muito específico sobre segunda de madrugada.' },
  // Lupa Ácida
  { chaves: ['lupa acida'], titulo: 'Lupa Ácida Inteligência | Curitiba', url: 'lupaacida.exemplo', trecho: 'Inteligência de ameaças com método, café e uma farmácia no térreo.' },
  // Blogs de segurança e ruído
  { chaves: ['ransomware'], titulo: 'Guia: o que fazer nas primeiras 4 horas de um ransomware', url: 'rabisco.exemplo/r/segurancainformacao', trecho: 'Isolar, preservar evidência, não desligar tudo no pânico e não pagar sem falar com o jurídico.' },
  { chaves: ['ransomware'], titulo: 'Rafael Kim: IoCs de grupos ativos no Brasil | Piu', url: 'piu.exemplo/busca?q=rafael kim', trecho: 'Pesquisador publica hashes, domínios e endereços .onion de grupos recentes.' },
  { chaves: ['black friday'], titulo: '10 golpes de Black Friday que sua tia vai cair', url: 'piu.exemplo/busca?q=black friday golpe', trecho: 'Boleto falso, Pix falso, loja falsa e a clássica "promoção só hoje" que dura o ano todo.' },
  { chaves: ['osint'], titulo: 'OSINT sem queimar o próprio perfil: fantoches, VPN e paciência', url: 'rabisco.exemplo/r/segurancainformacao', trecho: 'Nunca curta, nunca siga, nunca comente. Anote a fonte e o horário de tudo.' },
  { chaves: ['lgpd', 'investigacao'], titulo: 'LGPD e investigação privada: legítimo interesse não é cheque em branco', url: 'lupaacida.exemplo', trecho: 'Finalidade, necessidade e minimização. O Hélio escreveu isso em caixa alta, então é sério.' },
  { chaves: ['fernando hype'], titulo: 'Fernando Hype explica o ataque (sem saber o que é ataque)', url: 'piu.exemplo/busca?q=fernando hype', trecho: '"O hacker provavelmente usou o algoritmo da nuvem." Um milhão de visualizações.' },
];

export const ferramentas: DadosFerramentas = {
  busca,
  whois,
  certs,
  dns,
  wayback,
  usuariosExtra,
  vazamentos,
  carteiras,
  hashes,
};
