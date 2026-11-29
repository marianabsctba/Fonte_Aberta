// Relatório do caso Maré Baixa. Regras: alternativas com tamanho e detalhe parecidos,
// nenhuma dica no texto; pessoas e usuários vêm do que o jogador conheceu e anotou.
import { est } from '../../motor/estado';
import { pesoConfianca, type Avaliacao, type ConfigRelatorio, type RespostasRel } from '../../motor/relatorio';

const IND = { id: 'indeterminado', rotulo: 'Não foi possível determinar' };

export const relatorioMare: ConfigRelatorio = {
  titulo: 'Relatório de inteligência: ameaça Maré Baixa contra a MegaLar',
  usaIocs: true,
  perguntas: [
    { id: 'operador', pir: 'PIR 1', confianca: true, origem: 'usuarios', texto: 'Qual conta opera o Maré Baixa?', opcoes: [IND] },
    { id: 'identidade', pir: 'PIR 1', confianca: true, origem: 'pessoas', texto: 'Quem é a pessoa por trás dessa conta?', opcoes: [IND] },
    {
      id: 'vetor', pir: 'PIR 2', confianca: true, texto: 'Qual o vetor inicial mais provável?',
      opcoes: [
        { id: 'phishing', rotulo: 'Phishing com tema de Black Friday contra lojas' },
        { id: 'web', rotulo: 'Falha explorada na plataforma de e-commerce' },
        { id: 'fornecedor', rotulo: 'Fornecedor comprometido com acesso à rede' },
        { id: 'vpnold', rotulo: 'Credencial válida usada em acesso remoto' },
        { id: 'rdp', rotulo: 'RDP exposto em servidor de loja com senha fraca' },
        { id: 'usb', rotulo: 'Pendrive infectado deixado na loja' },
        IND,
      ],
    },
    { id: 'iab', pir: 'PIR 2', confianca: false, origem: 'usuarios', texto: 'Quem forneceu o acesso ao grupo?', opcoes: [{ id: 'nenhum', rotulo: 'O próprio grupo obteve o acesso' }, IND] },
    { id: 'insider', pir: 'PIR 3', confianca: true, origem: 'pessoas', texto: 'Houve participação de alguém de dentro? Quem?', opcoes: [{ id: 'nao', rotulo: 'Não há indício de participação interna' }, IND] },
    {
      id: 'mandante', pir: 'PIR 5', confianca: true, origem: 'pessoas', texto: 'Alguém encomendou ou financiou o ataque?',
      opcoes: [{ id: 'grupo', rotulo: 'Não: motivação financeira do próprio grupo' }, { id: 'concorrente', rotulo: 'Sim: um concorrente da MegaLar' }, IND],
    },
  ],
  attack: [
    { id: 'T1133', rotulo: 'T1133 External Remote Services' },
    { id: 'T1078', rotulo: 'T1078 Valid Accounts' },
    { id: 'T1566', rotulo: 'T1566 Phishing' },
    { id: 'T1190', rotulo: 'T1190 Exploit Public-Facing Application' },
    { id: 'T1110', rotulo: 'T1110 Brute Force' },
    { id: 'T1195', rotulo: 'T1195 Supply Chain Compromise' },
    { id: 'T1486', rotulo: 'T1486 Data Encrypted for Impact' },
    { id: 'T1498', rotulo: 'T1498 Network Denial of Service' },
    { id: 'T1567', rotulo: 'T1567 Exfiltration Over Web Service' },
    { id: 'T1091', rotulo: 'T1091 Replication Through Removable Media' },
    { id: 'T1200', rotulo: 'T1200 Hardware Additions' },
    { id: 'T1059', rotulo: 'T1059 Command and Scripting Interpreter' },
  ],
  recomendacoes: [
    { id: 'treinar', rotulo: 'Campanha relâmpago de conscientização contra phishing' },
    { id: 'desligar', rotulo: 'Desativar acessos remotos legados e contas sem dono' },
    { id: 'mfa', rotulo: 'Exigir MFA em VPN e em todas as contas de serviço' },
    { id: 'pagar', rotulo: 'Negociar com o grupo um resgate antecipado menor' },
    { id: 'bloquear', rotulo: 'Bloquear e monitorar os indicadores do relatório' },
    { id: 'expor', rotulo: 'Divulgar os suspeitos para desencorajar o ataque' },
    { id: 'backup', rotulo: 'Testar a restauração dos backups offline já' },
    { id: 'hackback', rotulo: 'Derrubar a infraestrutura do grupo antes da data' },
    { id: 'autoridade', rotulo: 'Preservar evidências e comunicar a Polícia Federal' },
    { id: 'escudo', rotulo: 'Contratar a consultoria indicada pela diretoria' },
    { id: 'insider_rh', rotulo: 'Apuração interna com jurídico e RH, em sigilo' },
    { id: 'senhas', rotulo: 'Trocar a senha de todos os usuários das lojas' },
  ],
  avaliar: avaliarMare,
};

const IOCS_BONS = ['s_onion_vaz', 's_onion_porao', 's_onion_balcao', 's_carteira_resgate', 's_carteira_cafe', 's_carteira_op', 's_carteira_balcao', 's_imprensa', 's_hash_loader', 's_ip_c2'];
const IOCS_RUINS = ['s_vpnold', 's_ip_vpnold', 's_megalar', 's_kraken_ce', 's_nome_chico', 's_debora'];
const OPERADOR = ['s_kraken', 's_kr4k3n'];

/** Respostas de "usuarios" chegam como id do seletor do caso (ou texto livre) */
const eUm = (v: string | undefined, ids: string[]) => !!v && ids.includes(v);

function avaliarMare(r: RespostasRel): Avaliacao {
  const e = est();
  const fatos = new Set(e.fatos);
  const R = r.respostas;
  const C = r.confianca;
  const itens: Avaliacao['itens'] = [];
  let pontos = 0;
  let max = 0;

  const pergunta = (id: string, certo: boolean, rot: string, peso: number, ok: string, ruim: string) => {
    max += peso;
    const resp = R[id];
    const w = pesoConfianca(C[id]);
    if (certo) {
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

  pergunta('operador', eUm(R.operador, OPERADOR), 'Operador', 10, 'Kraken, do Porão, antigo kr4k3n_br.', 'O operador é o Kraken do Porão.');
  pergunta('identidade', R.identidade === 'thiago', 'Identidade', 20, 'Thiago Bastos Lemes. Caminhos independentes, uma pessoa.', R.identidade === 'chico' ? 'Você entregou o streamer. A bandeira falsa funcionou com você.' : 'A pessoa por trás do Kraken é Thiago Bastos Lemes, de Joinville.');
  pergunta('vetor', R.vetor === 'vpnold', 'Vetor inicial', 20, 'Credencial da svc_vpn_backup, sem MFA, na vpn-old esquecida.', 'O vetor era a credencial da conta de serviço na VPN legada.');
  pergunta('iab', eUm(R.iab, ['s_balcao']), 'Quem vendeu o acesso', 5, '0xBalcão, o corretor de acesso.', 'Quem vendeu foi o 0xBalcão.');
  pergunta('insider', R.insider === 'wellington', 'Participação interna', 15, 'Wellington Saraiva. Doloroso, mas sólido.', R.insider === 'debora' ? 'Débora reclama, não acessa VPN. Raiva não é capacidade.' : 'Quem vendeu a credencial foi o Wellington Saraiva.');
  const provaMandante = fatos.has('F61') && fatos.has('F62') && (fatos.has('F63') || fatos.has('F60'));
  const mandanteComProva = R.mandante === 'otavio' && provaMandante;
  if (R.mandante === 'otavio' && !provaMandante) {
    max += 10;
    pontos -= 4;
    itens.push({ rotulo: 'Mandante', ok: false, comentario: 'Você acusou o CISO sem reunir a evidência. Pode até estar certo, mas sem prova é só antipatia.' });
  } else pergunta('mandante', mandanteComProva, 'Mandante', 10, 'O CISO encomendou o próprio incêndio. Isso vai em relatório separado, TLP:RED.', 'Tinha mais gente lucrando. Os certificados do site de imprensa do grupo contavam a história.');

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
  max += 8;
  if (r.iocs.length) {
    const bons = r.iocs.filter((i) => IOCS_BONS.includes(i)).length;
    const ruins = r.iocs.filter((i) => IOCS_RUINS.includes(i)).length;
    const ruido = r.iocs.length - bons - ruins;
    pontos += Math.min(8, bons * 1.5) - ruins * 2 - ruido * 0.5;
    itens.push({ rotulo: 'IoCs', ok: ruins === 0 && bons >= 3 && ruido <= 1, comentario: ruins ? 'Entrou como indicador ativo do próprio cliente ou de inocente. Bloquear isso não ajuda ninguém.' : ruido > 1 ? `${bons} indicadores úteis e ${ruido} que só fazem barulho no SIEM.` : `${bons} indicadores úteis.` });
  } else itens.push({ rotulo: 'IoCs', ok: false, comentario: 'Nenhum IoC. O SOC queria algo para bloquear.' });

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
  const neutras = r.recomendacoes.filter((x) => !recBoas.includes(x) && !recRuins.includes(x)).length;
  pontos += rb * 1.6 - rr.length * 3 - neutras * 0.5;
  itens.push({
    rotulo: 'Recomendações', ok: r.recomendacoes.includes('desligar') && rr.length === 0,
    comentario: rr.includes('hackback') ? 'Derrubar infraestrutura alheia é crime aqui também (art. 154-A). O Hélio desmaiou.'
      : rr.includes('pagar') ? 'Pagar resgate financia o próximo ataque e não garante nada.'
        : rr.includes('expor') ? 'Expor suspeito em público atrapalha a polícia e abre processo contra a Lupa.'
          : rr.includes('escudo') ? 'Você recomendou contratar a consultoria do próprio mandante. Ele agradece.'
            : r.recomendacoes.includes('desligar') ? 'Ações práticas, na ordem certa.' : 'Faltou fechar a porta por onde eles iam entrar.',
  });

  if (e.opsec < 3) itens.push({ rotulo: 'OPSEC', ok: false, comentario: `${3 - e.opsec} deslize(s): ${e.opsecMotivos[0] ?? ''}` });

  const nota = Math.max(0, Math.min(100, Math.round((pontos / max) * 100)));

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
