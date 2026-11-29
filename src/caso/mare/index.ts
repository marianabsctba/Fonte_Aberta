// Caso principal: Maré Baixa. Junta o conteúdo de todas as redes.
import type { Caso } from '../../motor/tipos';
import * as piu from './piu';
import * as rabisco from './rabisco';
import * as tiktaque from './tiktaque';
import * as fotogra from './fotogra';
import * as rostolivro from './rostolivro';
import * as conectain from './conectain';
import * as discordia from './discordia';
import * as telegrama from './telegrama';
import * as zapzap from './zapzap';
import * as codigohub from './codigohub';
import * as darkweb from './darkweb';
import { ferramentas } from './ferramentas';
import { seletores } from './seletores';
import { fatos, pessoas } from './fatos';
import { arquivos, contatos, mensagens } from './mensagens';

const redes = [piu, rabisco, tiktaque, fotogra, rostolivro, conectain, discordia, telegrama, zapzap, codigohub, darkweb];

export const casoMare: Caso = {
  id: 'mare-baixa',
  titulo: 'Maré Baixa',
  inicio: '2026-11-27T03:00:00-03:00',
  prazo: '2026-11-30T03:00:00-03:00',
  briefing:
    'Sexta-feira, 27 de novembro de 2026, 03:00. Black Friday. No fórum Porão, o usuário Kraken anuncia que o grupo Maré Baixa vai cifrar e derrubar a MegaLar, 1.200 lojas de casa e construção, às 03:00 de segunda. A MegaLar contratou a Lupa Ácida. Você tem 72 horas para descobrir quem, como e por quê.',
  pessoas,
  perfis: redes.flatMap((r) => r.perfis),
  posts: redes.flatMap((r) => r.posts),
  seletores,
  fatos,
  ferramentas,
  onion: darkweb.onion,
  arquivos,
  contatos,
  mensagens,
};
