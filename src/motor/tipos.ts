// Tipos do caso. Todo conteúdo do jogo (perfis, posts, páginas onion,
// dados das ferramentas, fatos, eventos) obedece a estes formatos.

export type RedeId =
  | 'piu' // paródia do X
  | 'fotogra' // paródia do Instagram
  | 'rostolivro' // paródia do Facebook
  | 'conectain' // paródia do LinkedIn
  | 'discordia' // paródia do Discord
  | 'telegrama' // paródia do Telegram
  | 'zapzap' // paródia do WhatsApp (só via exportação no app Arquivos)
  | 'codigohub' // paródia do GitHub
  | 'tiktaque' // paródia do TikTok
  | 'rabisco' // paródia do Reddit
  | 'porao' // fórum .onion
  | 'mercado' // mercado de acesso .onion
  | 'vazamento' // site de vazamento do grupo .onion
  | 'colar'; // paste site .onion

/** Data no formato ISO com fuso, ex.: 2026-11-26T22:14:00-03:00 */
export type DataISO = string;

export interface Perfil {
  id: string; // único no caso inteiro, ex.: 'piu_kraken_ce'
  rede: RedeId;
  handle: string; // sem @
  nome: string; // nome de exibição
  pessoa?: string; // id da Pessoa por trás (pode ficar oculto pro jogador)
  retrato?: string; // id do retrato em public/retratos/<id>.webp; sem retrato usa avatar gerado
  bio?: string;
  local?: string;
  site?: string;
  criadoEm?: DataISO;
  seguidores?: number;
  seguindo?: number;
  verificado?: boolean;
  privado?: boolean;
  suspeito?: boolean; // curtir/seguir com a conta pessoal queima OPSEC
  capa?: string; // cor ou gradiente CSS da capa
  /** Campos específicos de cada rede (experiência do ConectaIn, repos do CódigoHub, servidor do Discórdia...) */
  extra?: Record<string, unknown>;
}

export interface Midia {
  id: string; // único, ex.: 'm_setup_thiago'
  tipo: 'foto' | 'video' | 'print' | 'arquivo';
  /** Descrição visual (vira o alt e a legenda da cena ilustrada) */
  descricao: string;
  /** Cena SVG pronta (string svg) ou caminho em public/; opcional */
  svg?: string;
  imagem?: string;
  /** Conteúdo textual de prints (terminal, chat, painel). Renderizado como captura de tela. */
  printTexto?: string;
  printEstilo?: 'terminal' | 'janela' | 'chat' | 'navegador';
  /** Metadados que o visualizador de EXIF mostra */
  exif?: Record<string, string>;
  /** Resultados da busca reversa de imagem */
  reversa?: { titulo: string; url: string; data?: string; nota?: string }[];
  /** Hash SHA-256 do arquivo (para ferramenta de hash) */
  sha256?: string;
}

export interface Post {
  id: string; // único no caso inteiro, ex.: 'piu_kraken_ce_live1'
  rede: RedeId;
  autor: string; // id do Perfil
  data: DataISO;
  texto: string; // aceita @menção, #tag, URLs e quebras de linha
  midia?: Midia[];
  /** id do post ao qual este responde (thread, comentário, reply) */
  respondeA?: string;
  /** Canal, grupo, sub ou thread onde está (Discórdia: 'servidor/canal'; Rabisco: 'r/sub'; Porão: id da thread) */
  canal?: string;
  titulo?: string; // Rabisco, Porão, CódigoHub (mensagem de commit), ConectaIn (artigo)
  local?: string; // check-in, local marcado
  curtidas?: number;
  compartilhamentos?: number;
  visualizacoes?: number;
  /** Some da rede neste horário (mas pode sobrar no Wayback ou no cache) */
  apagadoEm?: DataISO;
  editadoEm?: DataISO;
  fixado?: boolean;
  /** Campos específicos (reações do Discórdia, hash do commit, preço no mercado...) */
  extra?: Record<string, unknown>;
}

export interface Pessoa {
  id: string;
  nome: string;
  retrato?: string;
  /** Resumo visível no quadro depois de identificada */
  resumo: string;
}

export type TipoSeletor =
  | 'usuario'
  | 'email'
  | 'nome'
  | 'telefone'
  | 'carteira'
  | 'dominio'
  | 'ip'
  | 'hash'
  | 'onion'
  | 'convite'
  | 'local'
  | 'empresa'
  | 'conta'
  | 'chave';

export interface Seletor {
  id: string;
  tipo: TipoSeletor;
  valor: string; // forma canônica
  /** Outras grafias que também reconhecem o seletor */
  aliases?: string[];
  /** Pode ser marcado como IoC no relatório */
  ioc?: boolean;
}

export type Gatilho =
  | { tipo: 'ver'; alvo: string } // id de post, perfil, página onion ou arquivo
  | { tipo: 'ferramenta'; ferramenta: FerramentaId; consulta: string }
  | { tipo: 'anotar'; seletor: string } // id do seletor
  | { tipo: 'fato'; fato: string } // depende de outro fato
  | { tipo: 'todos'; de: Gatilho[] }
  | { tipo: 'algum'; de: Gatilho[] };

export interface Fato {
  id: string;
  titulo: string;
  texto: string;
  gatilho: Gatilho;
  /** ids de Pessoa, Perfil ou Seletor que o fato liga com fio vermelho no quadro */
  liga: string[];
  /** Admiralty: confiabilidade da fonte (A a F) e credibilidade da informação (1 a 6) */
  fonte: 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
  credibilidade: 1 | 2 | 3 | 4 | 5 | 6;
  /** Comentário da Vera quando o fato aparece */
  comentario?: string;
  /** Revela a identidade de uma Pessoa no quadro */
  revelaPessoa?: string;
}

export type FerramentaId =
  | 'buscador'
  | 'whois'
  | 'certs'
  | 'dns'
  | 'wayback'
  | 'exif'
  | 'reversa'
  | 'usuarios'
  | 'vazamentos'
  | 'blockchain'
  | 'hash'
  | 'decodificador';

export interface ResultadoBusca {
  /** Palavras que precisam aparecer todas na consulta (minúsculas, sem acento) */
  chaves: string[];
  titulo: string;
  url: string; // se for de rede do jogo, clicar abre no navegador
  trecho: string;
}

export interface Certificado {
  id: string; // número de série ou id do log
  emissor: string;
  emitido: string; // AAAA-MM-DD
  expira: string;
  nomes: string[]; // CN + SANs
}

export interface RegistroDNS {
  nome: string;
  tipo: 'A' | 'AAAA' | 'CNAME' | 'MX' | 'NS' | 'TXT';
  valor: string;
  primeiro: string;
  ultimo: string;
}

export interface CapturaWayback {
  data: string; // AAAA-MM-DD HH:MM
  /** Texto ou HTML simples da captura */
  conteudo: string;
}

export interface Vazamento {
  base: string; // nome da base vazada
  data: string;
  campos: Record<string, string>; // campos já mascarados onde for sensível
}

export interface Transacao {
  hash: string;
  data: string;
  de: string[];
  para: { endereco: string; valor: number }[];
  nota?: string;
}

export interface Carteira {
  endereco: string;
  rotulo?: string; // ex.: 'Depósito de exchange (CambioFácil)'
  saldo: number;
  recebido: number;
  txs: Transacao[];
}

export interface InfoHash {
  nomes: string[];
  deteccoes: string; // ex.: '41/72'
  familia?: string;
  primeiroVisto: string;
  tipo: string;
  notas?: string;
}

export interface DadosFerramentas {
  busca: ResultadoBusca[];
  whois: Record<string, string>;
  certs: Record<string, Certificado[]>;
  dns: Record<string, RegistroDNS[]>;
  wayback: Record<string, CapturaWayback[]>;
  /** Sites fora das redes do jogo que o enumerador de usuário também checa */
  usuariosExtra: Record<string, { site: string; url: string }[]>;
  vazamentos: Record<string, Vazamento[]>;
  carteiras: Record<string, Carteira>;
  hashes: Record<string, InfoHash>;
}

export interface PaginaOnion {
  id: string;
  endereco: string; // xxxxx.onion
  titulo: string;
  tipo: 'forum' | 'mercado' | 'vazamento' | 'colar' | 'outro';
  /** Rede de onde vêm os posts mostrados (porao, mercado, vazamento, colar) */
  rede?: RedeId;
  extra?: Record<string, unknown>;
}

export interface Arquivo {
  id: string;
  nome: string; // ex.: 'Conversa do ZapZap com Infra MegaLar.txt'
  tipo: 'zapzap' | 'texto' | 'pdf' | 'email';
  /** Chega na pasta neste horário (ou quando o fato for descoberto) */
  chegaEm?: DataISO;
  chegaComFato?: string;
  /** Para zapzap: ids de posts da rede zapzap; para texto: conteúdo */
  posts?: string[];
  conteudo?: string;
  de?: string;
}

export interface Contato {
  id: string;
  nome: string;
  retrato?: string;
  cargo: string;
}

export interface Mensagem {
  de: string; // id do Contato
  em: DataISO;
  texto: string;
  /** Só chega se este fato já tiver sido descoberto */
  seFato?: string;
}

export interface Caso {
  id: string;
  titulo: string;
  inicio: DataISO;
  prazo: DataISO;
  briefing: string;
  pessoas: Pessoa[];
  perfis: Perfil[];
  posts: Post[];
  seletores: Seletor[];
  fatos: Fato[];
  ferramentas: DadosFerramentas;
  onion: PaginaOnion[];
  arquivos: Arquivo[];
  contatos: Contato[];
  mensagens: Mensagem[];
}
