// Mensagens, contatos e arquivos do caso Maré Baixa.
import type { Arquivo, Contato, Mensagem } from '../../motor/tipos';
import { conversaInfra } from './zapzap';

export const contatos: Contato[] = [
  { id: 'vera', nome: 'Vera Kowalski', retrato: 'vera', cargo: 'Diretora, Lupa Ácida' },
  { id: 'bruna', nome: 'Bruna Tavares', retrato: 'bruna', cargo: 'Analista sênior, Lupa Ácida' },
  { id: 'helio', nome: 'Hélio Fontana', retrato: 'helio', cargo: 'Jurídico, Lupa Ácida' },
  { id: 'nelson', nome: 'Nelson Uchôa', retrato: 'nelson', cargo: 'Coordenador do SOC, MegaLar' },
  { id: 'otavio', nome: 'Otávio Prado Reis', retrato: 'otavio', cargo: 'CISO, MegaLar' },
];

const d = (dia: number, h: string) => `2026-11-${dia}T${h}:00-03:00`;

export const mensagens: Mensagem[] = [
  { de: 'vera', em: d(27, '03:00'), texto: 'Acordou? Ótimo, porque eu não dormi. Um tal de Kraken anunciou no Porão que vai cifrar a MegaLar às 03:00 de segunda. A MegaLar assinou com a gente faz 20 minutos. Você tem 72 horas.' },
  { de: 'vera', em: d(27, '03:01'), texto: 'Regras da casa: OSINT passivo. Lê, anota, cruza. Não interage, não invade, não compra nada de ninguém. Se for olhar suspeito, troca para a conta fantoche ali no topo. Conta pessoal em perfil de criminoso é convite para jantar na sua casa.' },
  { de: 'vera', em: d(27, '03:02'), texto: 'Dark web só pelo Navegador Tor. Selecionou um usuário, e-mail, carteira, domínio? Clica em "Anotar" e vai para o caderno. Pivota nas Ferramentas. O quadro monta sozinho o que estiver provado. No fim, relatório. Sem relatório, foi só um hobby caro.' },
  { de: 'bruna', em: d(27, '03:15'), texto: 'bem-vinde ao plantão de Black Friday. dica de quem já apanhou: comece pelo anúncio no Porão, depois puxe cada fio. e não confia em nick, nick é fantasia de carnaval.' },
  { de: 'helio', em: d(27, '03:40'), texto: 'BOM DIA. LEMBRANDO QUE BASE VAZADA SÓ COM FINALIDADE DE INVESTIGAÇÃO E MINIMIZAÇÃO (LGPD ART. 6º, III). NADA DE COMPRAR BASE. NADA DE "SÓ UMA ESPIADINHA" NO E-MAIL DOS OUTROS. ISSO É ART. 154-A DO CÓDIGO PENAL E EU ESTOU VELHO PARA VISITAR CLIENTE NA CARCERAGEM.' },
  { de: 'nelson', em: d(27, '04:30'), texto: 'Oi, aqui é o Nelson do SOC da MegaLar. Estou há 19 horas acordado por causa da Black Friday e agora isso. O jurídico liberou a exportação do grupo de infra (aparelhos corporativos, com termo). Vou mandar no seu Arquivos daqui a pouco, com hash e cadeia de custódia.' },
  { de: 'nelson', em: d(27, '05:10'), texto: 'Mandei. Tem 900 mensagens de impressora e 3 de coisa útil, boa sorte.' },
  { de: 'otavio', em: d(27, '07:00'), texto: 'Bom dia. Otávio, CISO da MegaLar. Já temos a situação sob controle. Preciso apenas de um relatório que confirme que é um ataque externo sofisticado, de grupo estrangeiro. O conselho entende melhor assim.' },
  { de: 'vera', em: d(27, '07:05'), texto: 'O cliente quer o relatório com a conclusão pronta. Clássico. A gente escreve o que a evidência mostra, nem uma vírgula a mais.' },
  { de: 'otavio', em: d(27, '15:00'), texto: 'Estão dizendo no Piu que é um rapaz de Fortaleza, Kraken_CE. Faz sentido: mesmo nome. Podemos fechar com isso? Tenho reunião com o conselho amanhã.' },
  { de: 'bruna', em: d(27, '15:20'), texto: 'nick igual é igual a sobrenome Silva. já vi analista entregar menino de 15 anos por causa de nick. a internet nunca esqueceu e o menino também não.' },
  { de: 'vera', em: d(27, '19:00'), texto: 'Doze horas. Se ainda não tem pelo menos o vetor, prioriza o vetor. Atribuição prende gente, vetor salva a empresa. As duas coisas são bonitas, uma é urgente.' },
  { de: 'helio', em: d(28, '09:00'), texto: 'ATENÇÃO: A JORNALISTA PATRÍCIA MOURA LIGOU AQUI. NINGUÉM FALA COM IMPRENSA. O RELATÓRIO É TLP:AMBER NO MÍNIMO. SE VAZAR NOME DE SUSPEITO, QUEM VAI PARA A CAPA SOMOS NÓS.' },
  { de: 'otavio', em: d(28, '11:00'), texto: 'Recomendo não perder tempo com a infraestrutura legada. Já está tudo descomissionado. Foquem no autor externo.' },
  { de: 'nelson', em: d(28, '11:30'), texto: '"Descomissionado". Rs. Se alguém achar alguma coisa sobre VPN velha, me manda direto, por favor. Eu tenho acesso ao firewall e nenhum medo do Otávio às 3 da manhã.' },
  { de: 'vera', em: d(28, '15:00'), texto: 'Metade do tempo. Lembrete: confiança é parte da resposta. "Quase certo" com uma fonte só é chute com gravata.' },
  { de: 'otavio', em: d(29, '09:00'), texto: 'Se o relatório não sair até hoje à noite, vou acionar uma consultoria parceira de resposta a incidentes. Tenho uma excelente em mente.' },
  { de: 'bruna', em: d(29, '09:10'), texto: '"uma excelente em mente". anotou?' },
  { de: 'vera', em: d(29, '21:00'), texto: 'Seis horas. Fecha o que tem. BLUF primeiro: o diretor lê três linhas e decide. O resto é para quem vai trabalhar.' },
  { de: 'vera', em: d(30, '01:00'), texto: 'Duas horas. Se não mandar agora, o relatório vira necrológio.' },

  // condicionadas a fatos
  { de: 'bruna', em: d(27, '03:00'), seFato: 'F12', texto: 'vi no quadro. Joinville? o cara do ataque "estrangeiro sofisticado" mora do lado do Beto Carrero. kkkkj (desculpa, peguei o vício dele)' },
  { de: 'nelson', em: d(27, '03:00'), seFato: 'F35', texto: 'Recebi da Vera o que vocês acharam da vpn-old. Desliguei o appliance e revoguei a svc_vpn_backup. Ela ainda tinha sessão aberta de um IP holandês. Vocês acabaram de me dar o melhor sábado da minha vida.' },
  { de: 'vera', em: d(27, '03:00'), seFato: 'F38', texto: 'Insider. Antes de escrever o nome no relatório, pense: isso vai para RH, jurídico e polícia. Tem que estar sólido e com fonte. Se estiver, escreve. Se não, "provável" e explica por quê.' },
  { de: 'vera', em: d(27, '03:00'), seFato: 'F64', texto: 'Li o que você ligou no quadro sobre o Otávio. Não manda nada para ele. Isso vai em relatório separado, TLP:RED, direto para o conselho e o jurídico da MegaLar. E respira. Você acabou de achar o verdadeiro cliente do ataque.' },
  { de: 'otavio', em: d(27, '03:00'), seFato: 'F61', texto: 'Vi que vocês andaram consultando certificados. Isso não está no escopo contratado. Peço que se atenham ao autor externo.' },
  { de: 'bruna', em: d(27, '03:00'), seFato: 'F20', texto: 'álibi do Kraken_CE com 4,2 mil testemunhas. agora imagina se a gente tivesse entregado o menino pro Otávio.' },
];

export const arquivos: Arquivo[] = [
  {
    id: 'arq_briefing', nome: 'Briefing MegaLar (contrato 2026-114).txt', tipo: 'texto', de: 'Vera Kowalski', chegaEm: d(27, '03:00'),
    conteudo: `LUPA ÁCIDA INTELIGÊNCIA
Contrato 2026-114: MegaLar Comércio de Materiais S.A.
Classificação: TLP:AMBER+STRICT

ESCOPO
- Monitoramento e coleta passiva em fontes abertas, redes sociais e fóruns da dark web.
- Ativos do cliente: megalar.exemplo e subdomínios; faixa 198.51.100.0/24.
- Contato técnico: Nelson Uchôa (SOC). Contato executivo: Otávio Prado Reis (CISO).

FORA DO ESCOPO
- Qualquer interação ativa com atores de ameaça (compra, negociação, engenharia social).
- Acesso não autorizado a qualquer sistema, inclusive de suspeitos.
- Pagamento de resgate (o cliente pode pedir; a gente diz que não).

PERGUNTAS DE INTELIGÊNCIA (PIR)
1. Quem opera o Maré Baixa e quem é a pessoa por trás?
2. Como o grupo pretende entrar (vetor inicial)?
3. Houve participação interna?
4. Quais IoCs bloquear agora?
5. Quem mais lucra com o ataque?

ENTREGÁVEL
Relatório de inteligência com BLUF, TLP, avaliação de confiança (Admiralty e linguagem estimativa), mapeamento ATT&CK, IoCs e recomendações. Prazo: antes de 30/11 03:00.`,
  },
  {
    id: conversaInfra.id, nome: `Conversa do ZapZap com ${conversaInfra.titulo}.txt`, tipo: 'zapzap', de: 'Nelson Uchôa', chegaEm: d(27, '05:10'),
    posts: conversaInfra.posts,
  },
  {
    id: 'arq_cadeia', nome: 'Cadeia de custódia ZapZap.txt', tipo: 'texto', de: 'Nelson Uchôa', chegaEm: d(27, '05:10'),
    conteudo: `TERMO DE CADEIA DE CUSTÓDIA
Item: exportação do grupo "Infra MegaLar" (aparelho corporativo MGL-CEL-0231)
Coletado por: Nelson Uchôa, com autorização do jurídico da MegaLar
Data da coleta: 27/11/2026 04:52
Política: uso de aparelho corporativo com termo de ciência assinado pelos colaboradores (cláusula 7.2)
SHA-256 do arquivo: 5b0e1c3f9a7d24c6e8b1f0a39d7c5e2b8a4f6d1c0e9b7a3f5d2c8e6b4a1f0d97

Observação do coletor: "Desculpem as figurinhas."`,
  },
];
