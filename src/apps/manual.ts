// Manual da Lupa: o que a analista precisa saber de CTI, com o humor da casa.
import { h } from '../redes/comum';

const CAPITULOS: [string, string][] = [
  ['Como jogar', `Tudo acontece no LupaOS. O relógio só anda quando você age: abrir página custa minutos, consulta de ferramenta custa mais. Você tem 72 horas de jogo.

1. Leia as Mensagens e o Briefing em Arquivos.
2. Navegue pelas redes, pela web e (pelo Navegador Tor) pela dark web.
3. Selecione com o mouse qualquer usuário, e-mail, domínio, IP, carteira, hash ou nome e clique em "Anotar" (ou Ctrl+Shift+A). O caderno reconhece seletores.
4. Pivote: cada seletor tem atalhos para a ferramenta certa. Mídias têm botões de EXIF, busca reversa e hash.
5. Quando a evidência fecha, um fato aparece no Quadro, com fio vermelho e nota Admiralty.
6. Entregue o Relatório antes do prazo. Ele decide o final.`],
  ['Ciclo de inteligência', `Planejamento e direção → coleta → processamento → análise → disseminação → feedback.

As PIR (Priority Intelligence Requirements) do briefing são as perguntas que o cliente precisa responder. Coleta sem PIR é acumular print. Se uma pista não responde nenhuma PIR, ela pode ser divertida, mas não é prioridade.`],
  ['OSINT passivo e OPSEC', `OSINT passivo: você observa o que é público sem interagir com o alvo. Nada de curtir, seguir, comentar, mandar mensagem ou comprar.

Conta fantoche (sock puppet): persona de pesquisa, sem ligação com você, criada com e-mail descartável e mantida separada. Use para olhar perfis suspeitos. Curtir com a conta pessoal avisa o alvo.

Tor esconde seu IP do site, mas não esconde login, e-mail corporativo nem hábito de escrita. "Gateway de onion" na web comum entrega seu tráfego para terceiros.

OPSEC tem três pontos no topo da tela. Zerou, o grupo descobre quem está olhando.`],
  ['Pivô e correlação', `Pivô é usar um dado para achar o próximo: usuário → outras redes; e-mail → vazamentos e commits; domínio → WHOIS, certificados (SAN), DNS passivo, capturas antigas; carteira → transações; foto → EXIF e busca reversa.

Regra de ouro da atribuição: pelo menos três caminhos independentes até a mesma pessoa. Nick igual não é pessoa igual. Um caminho só é fofoca, dois é coincidência, três começa a ser inteligência.`],
  ['Admiralty (fonte e informação)', `Confiabilidade da fonte: A (totalmente confiável) a E (não confiável), F (não dá para julgar).
Credibilidade da informação: 1 (confirmada por outras fontes) a 5 (improvável), 6 (não dá para julgar).

Blockchain e transparência de certificados costumam ser A: o dado não mente, só a interpretação. Fórum criminoso é C ou pior: criminoso também faz marketing. B2 é um bom dia.`],
  ['Linguagem estimativa', `Use palavras com probabilidade conhecida, não "talvez":
quase certo (95 a 99%), muito provável (80 a 95%), provável (55 a 80%), chance equilibrada (45 a 55%), improvável (20 a 45%), muito improvável (5 a 20%), remoto (1 a 5%).

Confiança alta com fonte fraca é chute de gravata. Confiança baixa em coisa óbvia é medo de assinar. As duas custam caro no relatório.`],
  ['TLP 2.0', `TLP:RED: só para quem está na sala. TLP:AMBER+STRICT: só dentro da organização do destinatário. TLP:AMBER: organização e clientes que precisam saber. TLP:GREEN: comunidade, não público. TLP:CLEAR: público.

Relatório com nome de suspeito e de funcionário do cliente nunca é CLEAR. Se for, a jornalista agradece e o jurídico chora.`],
  ['Modelo Diamante e ATT&CK', `Diamante: adversário, capacidade, infraestrutura e vítima. Toda intrusão liga os quatro vértices; achou dois, procure os outros.

MITRE ATT&CK cataloga táticas (o objetivo: acesso inicial, persistência, impacto...) e técnicas (o como, com código Txxxx). No relatório, marque só técnica que tenha evidência no caso: anúncio, análise de malware, conversa, configuração exposta. Técnica "provável porque todo ransomware faz" é chute.

Dica de método: leia a página da técnica no ATT&CK antes de marcar e confira se a sua evidência bate com a descrição, não só com o nome. ATT&CK não é bingo.`],
  ['Lei e ética', `LGPD: dado pessoal em investigação precisa de finalidade, necessidade e minimização (art. 6º) e base legal (art. 7º, legítimo interesse ou exercício regular de direitos). Registre o que coletou e por quê.

Código Penal, art. 154-A: invadir dispositivo é crime, mesmo de criminoso. Lei 12.737/2012. Marco Civil da Internet: guarda de registros por provedores, requisição só por ordem judicial.

Base vazada: consultar para investigação, com cuidado, sim. Comprar, não. Usar senha vazada para entrar, nunca.`],
  ['O relatório', `BLUF (bottom line up front): três linhas com a conclusão e a ação. O diretor lê isso e decide.

Depois: avaliação com confiança, IoCs para bloquear, técnicas ATT&CK, recomendações práticas e lacunas (o que você não sabe). Atribuição errada é pior que atribuição nenhuma: tem gente real do outro lado.`],
];

export function criarManual(): HTMLElement {
  const conteudo = h('article', { class: 'man-texto' });
  const indice = h('nav', { class: 'man-indice' });
  const abrir = (i: number) => {
    const [t, txt] = CAPITULOS[i];
    conteudo.replaceChildren(h('h2', null, t), ...txt.split('\n\n').map((p) => h('p', null, ...p.split('\n').flatMap((l, j) => (j ? [h('br'), l] : [l])))));
    [...indice.children].forEach((b, j) => b.classList.toggle('ativo', i === j));
  };
  indice.append(...CAPITULOS.map(([t], i) => h('button', { onclick: () => abrir(i) }, t)));
  abrir(0);
  return h('div', { class: 'app-manual' }, indice, conteudo);
}
