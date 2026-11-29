// Relatório do caso Maré Baixa: perguntas, opções e a régua da Vera.
import { est } from '../../motor/estado';
import { pesoConfianca, type Avaliacao, type ConfigRelatorio, type RespostasRel } from '../../motor/relatorio';

const IND = { id: 'indeterminado', rotulo: 'Não foi possível determinar' };

export const relatorioMare: ConfigRelatorio = {
  titulo: 'Relatório de inteligência: ameaça Maré Baixa contra a MegaLar',
  usaIocs: true,
  perguntas: [
    {
      id: 'operador', pir: 'PIR 1', confianca: true, texto: 'Qual identidade on-line opera o Maré Baixa?',
      opcoes: [
        { id: 'kraken', rotulo: 'Kraken (Porão), antigo kr4k3n_br', se: ['po_anuncio', 'po_kraken', 'F01'] },
        { id: 'kraken_ce', rotulo: 'Kraken_CE (streamer)', se: ['piu_kraken_ce', 'tt_kraken_ce'] },
        { id: 'siri', rotulo: 'siri_stress', se: ['rb_siri_memcached', 'F50'] },
        { id: 'balcao', rotulo: '0xBalcão', se: ['me_balcao_varejo', 'F30'] },
        { id: 'ostra', rotulo: 'Ostra (negociador)', se: ['s_ostra'] },
        IND,
      ],
    },
    {
      id: 'identidade', pir: 'PIR 1', confianca: true, texto: 'Quem é a pessoa por trás do operador?',
      opcoes: [
        { id: 'thiago', rotulo: 'Thiago Bastos Lemes (Joinville/SC)', se: ['F12', 'F09', 'F05', 's_nome_thiago', 's_email_thiago'] },
        { id: 'chico', rotulo: 'Francisco "Chico" Holanda (Fortaleza/CE)', se: ['piu_kraken_ce', 'tt_kraken_ce', 'F20'] },
        { id: 'kaique', rotulo: 'Kaique Moraes (Campinas/SP)', se: ['F50'] },
        { id: 'wellington', rotulo: 'Wellington Saraiva (Osasco/SP)', se: ['F38', 'cin_wellington', 'zz_wellington'] },
        { id: 'otavio', rotulo: 'Otávio Prado Reis (São Paulo/SP)', se: ['cin_otavio', 'piu_otavio'] },
        IND,
      ],
    },
    {
      id: 'vetor', pir: 'PIR 2', confianca: true, texto: 'Qual o vetor inicial provável?',
      opcoes: [
        { id: 'phishing', rotulo: 'Phishing de Black Friday contra funcionários das lojas' },
        { id: 'vpnold', rotulo: 'VPN SSL legada (vpn-old) com conta de serviço sem MFA vendida por IAB', se: ['F30', 'F32', 'F33', 'F34', 's_vpnold', 's_svc'] },
        { id: 'zeroday', rotulo: 'Zero-day na plataforma de e-commerce' },
        { id: 'rdp', rotulo: 'RDP exposto em loja' },
        { id: 'pendrive', rotulo: 'Pendrive deixado no estacionamento' },
        IND,
      ],
    },
    {
      id: 'iab', pir: 'PIR 2', confianca: false, texto: 'Quem vendeu o acesso inicial?',
      opcoes: [
        { id: 'balcao', rotulo: '0xBalcão', se: ['F30', 'F41', 's_balcao'] },
        { id: 'kraken', rotulo: 'O próprio Kraken', se: ['F01'] },
        { id: 'ostra', rotulo: 'Ostra', se: ['s_ostra'] },
        { id: 'nenhum', rotulo: 'Não houve venda de acesso' },
        IND,
      ],
    },
    {
      id: 'insider', pir: 'PIR 3', confianca: true, texto: 'Houve participação interna? De quem?',
      opcoes: [
        { id: 'wellington', rotulo: 'Sim: Wellington Saraiva, infraestrutura', se: ['F31', 'F34', 'F36', 'F37', 'cin_wellington', 'zz_wellington', 'fg_wel_saraiva'] },
        { id: 'debora', rotulo: 'Sim: Débora Nunes, RH', se: ['piu_debora_desabafo', 'piu_debora', 'cin_debora'] },
        { id: 'nelson', rotulo: 'Sim: Nelson Uchôa, SOC' },
        { id: 'otavio', rotulo: 'Sim: Otávio Prado Reis, CISO', se: ['cin_otavio', 'piu_otavio'] },
        { id: 'nao', rotulo: 'Não houve participação interna' },
        IND,
      ],
    },
    {
      id: 'mandante', pir: 'PIR 5', confianca: true, texto: 'Quem mais lucra com o ataque?',
      opcoes: [
        { id: 'grupo', rotulo: 'Só o próprio grupo (motivação financeira, resgate)' },
        { id: 'concorrente', rotulo: 'Um concorrente da MegaLar' },
        { id: 'otavio', rotulo: 'Otávio Prado Reis, via Escudo Prado Consultoria', se: ['F60', 'F61', 'F62', 's_escudo'] },
        { id: 'estado', rotulo: 'Um Estado estrangeiro' },
        IND,
      ],
    },
  ],
  attack: [
    { id: 'T1133', rotulo: 'T1133 External Remote Services' },
    { id: 'T1078', rotulo: 'T1078 Valid Accounts' },
    { id: 'T1566', rotulo: 'T1566 Phishing' },
    { id: 'T1190', rotulo: 'T1190 Exploit Public-Facing Application' },
    { id: 'T1110', rotulo: 'T1110 Brute Force' },
    { id: 'T1486', rotulo: 'T1486 Data Encrypted for Impact' },
    { id: 'T1498', rotulo: 'T1498 Network Denial of Service' },
    { id: 'T1567', rotulo: 'T1567 Exfiltration Over Web Service' },
    { id: 'T1200', rotulo: 'T1200 Hardware Additions' },
  ],
  recomendacoes: [
    { id: 'desligar', rotulo: 'Desligar a vpn-old e revogar a svc_vpn_backup agora', detalhe: 'contenção imediata do vetor' },
    { id: 'mfa', rotulo: 'MFA em toda VPN e conta de serviço, inventário de acessos remotos' },
    { id: 'bloquear', rotulo: 'Bloquear e monitorar os IoCs (C2, hash, domínios do grupo)' },
    { id: 'backup', rotulo: 'Validar backups offline e plano de resposta para segunda 03:00' },
    { id: 'autoridade', rotulo: 'Preservar evidências e acionar a Polícia Federal' },
    { id: 'insider_rh', rotulo: 'Tratar o insider com jurídico e RH, preservando provas, sem alertar o suspeito' },
    { id: 'pagar', rotulo: 'Negociar resgate antecipado com desconto de Black Friday' },
    { id: 'expor', rotulo: 'Divulgar o nome do suspeito nas redes para pressionar' },
    { id: 'hackback', rotulo: 'Invadir o servidor do grupo para apagar os dados' },
    { id: 'escudo', rotulo: 'Contratar a consultoria indicada pelo CISO para a resposta' },
  ],
  avaliar: avaliarMare,
};

const IOCS_BONS = ['s_onion_vaz', 's_onion_porao', 's_onion_balcao', 's_carteira_resgate', 's_carteira_cafe', 's_carteira_op', 's_carteira_balcao', 's_imprensa', 's_hash_loader', 's_ip_c2'];
const IOCS_RUINS = ['s_vpnold', 's_ip_vpnold', 's_megalar', 's_kraken_ce', 's_nome_chico', 's_debora'];

function avaliarMare(r: RespostasRel): Avaliacao {
  const e = est();
  const fatos = new Set(e.fatos);
  const R = r.respostas;
  const C = r.confianca;
  const itens: Avaliacao['itens'] = [];
  let pontos = 0;
  let max = 0;

  const pergunta = (id: string, certo: string, rot: string, peso: number, ok: string, ruim: string) => {
    max += peso;
    const resp = R[id];
    const w = pesoConfianca(C[id]);
    if (resp === certo) {
      pontos += peso * (0.6 + 0.4 * w);
      itens.push({ rotulo: rot, ok: true, comentario: ok + (w < 0.6 ? ' Mas você assinou com medo; a evidência aguentava mais confiança.' : '') });
    } else if (!resp || resp === 'indeterminado') {
      pontos += peso * 0.15;
      itens.push({ rotulo: rot, ok: null, comentario: 'Você disse que não sabe. Honesto. Não resolve, mas não estraga.' });
    } else {
      pontos -= peso * 0.6 * w;
      itens.push({ rotulo: rot, ok: false, comentario: ruim + (w >= 0.85 ? ' E com confiança alta, o que transforma erro em problema.' : '') });
    }
  };

  pergunta('operador', 'kraken', 'Operador', 10, 'Kraken, do Porão. Nick antigo kr4k3n_br.', 'O operador é o Kraken do Porão.');
  pergunta('identidade', 'thiago', 'Identidade', 20, 'Thiago Bastos Lemes. Três caminhos independentes, uma pessoa.', R.identidade === 'chico' ? 'Você entregou o streamer. A bandeira falsa era para gente como o Otávio, e funcionou com você.' : 'A pessoa por trás do Kraken é Thiago Bastos Lemes, de Joinville.');
  pergunta('vetor', 'vpnold', 'Vetor inicial', 20, 'A vpn-old e a svc_vpn_backup sem MFA. Isso fecha a porta.', 'O vetor era a VPN legada com conta de serviço sem MFA.');
  pergunta('iab', 'balcao', 'Corretor de acesso', 5, '0xBalcão, o IAB.', 'Quem vendeu foi o 0xBalcão.');
  pergunta('insider', 'wellington', 'Insider', 15, 'Wellington Saraiva. Doloroso, mas sólido.', R.insider === 'debora' ? 'Débora reclama, não acessa VPN. Raiva não é capacidade.' : 'O insider era o Wellington Saraiva.');
  const mandanteComProva = R.mandante === 'otavio' && fatos.has('F64');
  if (R.mandante === 'otavio' && !fatos.has('F64')) {
    max += 10;
    pontos -= 4;
    itens.push({ rotulo: 'Quem lucra', ok: false, comentario: 'Você acusou o CISO sem fechar a evidência no quadro. Pode até estar certo, mas sem prova é só antipatia.' });
  } else pergunta('mandante', 'otavio', 'Quem lucra', 10, 'O CISO encomendou o próprio incêndio. Isso vai em relatório separado, TLP:RED.', 'Tinha mais gente lucrando. Olhe os certificados do site de imprensa do grupo.');

  // TLP
  max += 5;
  if (r.tlp === 'TLP:AMBER+STRICT' || r.tlp === 'TLP:AMBER' || r.tlp === 'TLP:RED') { pontos += 5; itens.push({ rotulo: 'TLP', ok: true, comentario: `${r.tlp}. O Hélio dorme tranquilo.` }); }
  else { pontos -= r.tlp === 'TLP:CLEAR' ? 6 : 2; itens.push({ rotulo: 'TLP', ok: false, comentario: r.tlp === 'TLP:CLEAR' ? 'TLP:CLEAR com nome de suspeito. A Patrícia publicou antes do almoço.' : 'TLP:GREEN espalha para a comunidade nome de funcionário do cliente. Não.' }); }

  // BLUF
  max += 5;
  const b = r.bluf.trim();
  const blufOk = b.length >= 40 && b.length <= 700;
  if (blufOk) { pontos += 5; itens.push({ rotulo: 'BLUF', ok: true, comentario: 'Conclusão no topo, curta. O diretor leu.' }); }
  else itens.push({ rotulo: 'BLUF', ok: false, comentario: b.length < 40 ? 'Sem BLUF. O diretor abriu, viu tabela e fechou.' : 'BLUF de 700 caracteres não é BLUF, é capítulo.' });

  // IoCs
  if (r.iocs.length) {
    max += 8;
    const bons = r.iocs.filter((i) => IOCS_BONS.includes(i)).length;
    const ruins = r.iocs.filter((i) => IOCS_RUINS.includes(i)).length;
    pontos += Math.min(8, bons * 1.5) - ruins * 2;
    itens.push({ rotulo: 'IoCs', ok: ruins === 0 && bons >= 3, comentario: ruins ? 'Você colocou como IoC ativo do próprio cliente ou de inocente. Bloquear o streamer no firewall não ajuda ninguém.' : `${bons} indicadores úteis.` });
  } else { max += 8; itens.push({ rotulo: 'IoCs', ok: false, comentario: 'Nenhum IoC. O SOC queria algo para bloquear.' }); }

  // ATT&CK
  max += 6;
  const certosA = ['T1133', 'T1078', 'T1486', 'T1498', 'T1567'];
  const acertos = r.attack.filter((t) => certosA.includes(t)).length;
  const erros = r.attack.filter((t) => !certosA.includes(t)).length;
  pontos += Math.max(0, acertos * 1.2 - erros * 1.5);
  itens.push({ rotulo: 'ATT&CK', ok: acertos >= 3 && erros === 0, comentario: erros ? 'Marcou técnica sem evidência. ATT&CK não é bingo.' : `${acertos} técnicas com evidência.` });

  // recomendações
  max += 10;
  const recBoas = ['desligar', 'mfa', 'bloquear', 'backup', 'autoridade', 'insider_rh'];
  const recRuins = ['pagar', 'expor', 'hackback', 'escudo'];
  const rb = r.recomendacoes.filter((x) => recBoas.includes(x)).length;
  const rr = r.recomendacoes.filter((x) => recRuins.includes(x));
  pontos += rb * 1.6 - rr.length * 3;
  itens.push({
    rotulo: 'Recomendações', ok: r.recomendacoes.includes('desligar') && rr.length === 0,
    comentario: rr.includes('hackback') ? 'Hack back é crime aqui também (art. 154-A). O Hélio desmaiou.'
      : rr.includes('pagar') ? 'Pagar resgate financia o próximo ataque e não garante nada.'
        : rr.includes('expor') ? 'Expor suspeito em rede social atrapalha a polícia e abre processo contra a Lupa.'
          : rr.includes('escudo') ? 'Você recomendou contratar a consultoria do próprio mandante. Ele agradece.'
            : r.recomendacoes.includes('desligar') ? 'Ações práticas e na ordem certa.' : 'Faltou a única recomendação que salva a segunda-feira: desligar a vpn-old.',
  });

  // OPSEC
  if (e.opsec < 3) itens.push({ rotulo: 'OPSEC', ok: false, comentario: `${3 - e.opsec} deslize(s): ${e.opsecMotivos[0] ?? ''}` });

  const nota = Math.max(0, Math.min(100, Math.round((pontos / max) * 100)));

  // ---------- final ----------
  const vetorOk = R.vetor === 'vpnold' && r.recomendacoes.includes('desligar');
  const identOk = R.identidade === 'thiago';
  const insiderOk = R.insider === 'wellington';
  let final = 'escuras';
  if (R.identidade === 'chico') final = 'inocente';
  else if (identOk && vetorOk && insiderOk && !blufOk) final = 'ninguem_leu';
  else if (mandanteComProva && identOk && vetorOk) final = 'secreto';
  else if (identOk && vetorOk && insiderOk) final = 'prisao';
  else if (insiderOk && vetorOk) final = 'insider';
  else if (vetorOk) final = 'evitado';
  else if (identOk && insiderOk && !blufOk) final = 'ninguem_leu';
  return { final, nota, itens };
}
