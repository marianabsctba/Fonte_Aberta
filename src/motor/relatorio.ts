// Tipos do relatório de inteligência e da avaliação.
import type { Gatilho } from './tipos';

export interface OpcaoRel {
  id: string;
  rotulo: string;
  /** Só aparece se o jogador já viu/anotou/descobriu algo disso (ids de post, perfil, fato ou seletor) */
  se?: string[];
}

export interface PerguntaRel {
  id: string;
  pir: string;
  texto: string;
  /** Opções fixas (ficam depois das geradas) */
  opcoes: OpcaoRel[];
  /** Gera opções a partir do que o jogador conheceu: pessoas vistas ou usuários anotados */
  origem?: 'pessoas' | 'usuarios';
  confianca: boolean;
}

export interface ItemMarcar {
  id: string;
  rotulo: string;
  detalhe?: string;
}

export interface RespostasRel {
  tlp: string;
  bluf: string;
  respostas: Record<string, string>;
  confianca: Record<string, string>;
  iocs: string[]; // ids de seletor
  attack: string[];
  recomendacoes: string[];
  enviadoEm?: number;
}

export interface Avaliacao {
  final: string;
  nota: number;
  itens: { rotulo: string; ok: boolean | null; comentario: string }[];
}

export interface ConfigRelatorio {
  titulo: string;
  perguntas: PerguntaRel[];
  attack: ItemMarcar[];
  recomendacoes: ItemMarcar[];
  usaIocs: boolean;
  avaliar(r: RespostasRel): Avaliacao;
}

export const CONFIANCAS = [
  ['quase_certo', 'Quase certo (95 a 99%)'],
  ['muito_provavel', 'Muito provável (80 a 95%)'],
  ['provavel', 'Provável (55 a 80%)'],
  ['equilibrado', 'Chance equilibrada (45 a 55%)'],
  ['improvavel', 'Improvável (20 a 45%)'],
] as const;

export const TLPS = ['TLP:RED', 'TLP:AMBER+STRICT', 'TLP:AMBER', 'TLP:GREEN', 'TLP:CLEAR'];

/** Peso da confiança: quanto a pessoa apostou na resposta */
export function pesoConfianca(c: string | undefined): number {
  return { quase_certo: 1, muito_provavel: 0.85, provavel: 0.65, equilibrado: 0.5, improvavel: 0.3 }[c ?? ''] ?? 0.5;
}

export type { Gatilho };
