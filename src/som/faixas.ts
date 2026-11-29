// Partituras das faixas. Cada compasso tem 16 passos (semicolcheias).
// Bateria, piano e pulso usam um caractere por passo:
//   x = toque, X = toque forte, - = toque fantasma, o = chimbal aberto, r = aro, _ = segura a nota anterior, . = pausa
// Baixo e arpejo usam fichas separadas por espaço: número (semitons acima da raiz no baixo,
// índice da voz do acorde no arpejo), _ segura, . pausa.

export type IdFaixa = 'capa' | 'inv1' | 'inv2' | 'inv3' | 'darkweb' | 'relatorio' | 'final';

export interface Acorde {
  /** Nota MIDI do baixo (oitava 1 ou 2). */
  raiz: number;
  /** Voicing do piano elétrico, notas MIDI. */
  voz: number[];
}

export interface Niveis {
  rhodes: number;
  baixo: number;
  bateria: number;
  arpejo: number;
  pulso: number;
  pad: number;
  vinil: number;
}

export interface Faixa {
  id: IdFaixa;
  /** Andamento no começo e no fim da faixa de tensão. */
  bpm: [number, number];
  /** Atraso das semicolcheias pares, fração do passo (0 reto, 0.33 tercinado). */
  swing: number;
  acordes: Acorde[];
  compassosPorAcorde: number;
  rhodes: string[];
  /** Transposição do piano em semitons. */
  rhodesOitava: number;
  baixo: string[];
  bumbo: string[];
  caixa: string[];
  chimbal: string[];
  arpejo?: string[];
  pulso?: string[];
  pad: boolean;
  niveis: Niveis;
  /** Tensão local (0 a 1) a partir da qual cada camada entra. */
  limiares: { arpejo: number; pulso: number; chimbalDobrado: number };
  /** Corte do filtro geral da faixa, do calmo ao tenso. */
  corte: [number, number];
  /** Compasso em que a bateria entra. */
  entradaBateria: number;
  /** Tempo de eco em batidas. */
  eco: number;
}

const NUNCA = 2;

const faixas: Record<IdFaixa, Faixa> = {
  // Capa: Fá menor preguiçoso, só piano, baixo redondo e bateria bem atrás.
  capa: {
    id: 'capa',
    bpm: [72, 74],
    swing: 0.24,
    acordes: [
      { raiz: 41, voz: [56, 60, 63, 67] }, // Fm9
      { raiz: 46, voz: [56, 60, 61, 65] }, // Bbm9
      { raiz: 39, voz: [55, 60, 61, 65] }, // Eb13
      { raiz: 37, voz: [53, 56, 60, 63] }, // Dbmaj9
    ],
    compassosPorAcorde: 1,
    rhodes: ['x______.x_____..', 'x_________..x_._'],
    rhodesOitava: 0,
    baixo: [
      '0 _ _ _ _ _ . . 0 _ . 7 _ _ . .',
      '0 _ _ . . . 12 . 10 _ _ . 7 _ . .',
    ],
    bumbo: ['x.........x.....', 'x.......x.x.....'],
    caixa: ['....x.......x...'],
    chimbal: ['x.x.x-x.x.x.x-x.'],
    pad: false,
    niveis: { rhodes: 1, baixo: 0.8, bateria: 0.55, arpejo: 0, pulso: 0, pad: 0, vinil: 0.9 },
    limiares: { arpejo: NUNCA, pulso: NUNCA, chimbalDobrado: NUNCA },
    corte: [5200, 5200],
    entradaBateria: 2,
    eco: 0.75,
  },

  // Investigação, nível 1: Ré menor, café ainda quente.
  inv1: {
    id: 'inv1',
    bpm: [78, 86],
    swing: 0.21,
    acordes: [
      { raiz: 38, voz: [53, 57, 60, 64] }, // Dm9
      { raiz: 43, voz: [53, 57, 59, 64] }, // G13
      { raiz: 36, voz: [52, 55, 59, 62] }, // Cmaj9
      { raiz: 45, voz: [55, 61, 65, 70] }, // A7(b9 b13)
    ],
    compassosPorAcorde: 1,
    rhodes: ['x__.._x__..x_.._', 'x_____..x__.x_._'],
    rhodesOitava: 0,
    baixo: [
      '0 _ _ . . . 0 . . 7 _ . 10 _ . .',
      '0 _ _ . 12 . . 0 . . 7 _ 5 _ 3 .',
    ],
    bumbo: ['x......x..x.....', 'x.........x..x..'],
    caixa: ['....x.......x...', '....x.......x..-'],
    chimbal: ['x.x-x.x.x.x-x.xo', 'x.x-x.x.x.x-x.x.'],
    pad: false,
    niveis: { rhodes: 1, baixo: 0.85, bateria: 0.7, arpejo: 0, pulso: 0, pad: 0, vinil: 0.8 },
    limiares: { arpejo: NUNCA, pulso: NUNCA, chimbalDobrado: 0.7 },
    corte: [5200, 6800],
    entradaBateria: 1,
    eco: 0.75,
  },

  // Nível 2: Lá menor, a pista começa a esquentar; pad discreto e arpejo que aparece no fim.
  inv2: {
    id: 'inv2',
    bpm: [86, 94],
    swing: 0.17,
    acordes: [
      { raiz: 45, voz: [55, 60, 64, 71] }, // Am9
      { raiz: 41, voz: [52, 57, 59, 64] }, // Fmaj7(#11)
      { raiz: 38, voz: [53, 57, 60, 64] }, // Dm9
      { raiz: 40, voz: [56, 62, 67, 71] }, // E7(#9)
    ],
    compassosPorAcorde: 1,
    rhodes: ['x_..x_..._x_..x_', 'x_..x_..x_..._x.'],
    rhodesOitava: 0,
    baixo: [
      '0 _ . 0 . . 12 . 0 _ . 7 . . 10 .',
      '0 _ . 0 . . 7 . 0 _ . 3 . 5 . 7',
    ],
    bumbo: ['x..x......x..x..', 'x..x......x.x...'],
    caixa: ['....x..-....x...', '....x..-....x.-.'],
    chimbal: ['x-x-x-x-x-x-x-xo'],
    arpejo: ['0 . 2 . 1 . 3 . 0 . 2 . 4 . 3 .'],
    pad: true,
    niveis: { rhodes: 0.95, baixo: 0.9, bateria: 0.8, arpejo: 0.8, pulso: 0, pad: 0.6, vinil: 0.7 },
    limiares: { arpejo: 0.55, pulso: NUNCA, chimbalDobrado: 0.8 },
    corte: [6000, 7500],
    entradaBateria: 0,
    eco: 0.75,
  },

  // Nível 3: Dó menor, últimas horas. Pulso grave em semínimas e arpejo inquieto em semicolcheias.
  inv3: {
    id: 'inv3',
    bpm: [94, 108],
    swing: 0.1,
    acordes: [
      { raiz: 36, voz: [55, 62, 63, 67] }, // Cm(add9)
      { raiz: 44, voz: [55, 60, 62, 63] }, // Abmaj7(#11)
      { raiz: 41, voz: [56, 60, 63, 67] }, // Fm9
      { raiz: 43, voz: [53, 56, 59, 63] }, // G7alt
    ],
    compassosPorAcorde: 1,
    rhodes: ['x_.x_..x_.x_....', 'x_.x_..x_...x_..'],
    rhodesOitava: 0,
    baixo: [
      '0 _ . 0 . 0 . . 0 _ . 0 . 12 10 .',
      '0 _ . 0 . 0 . . 7 _ . 7 . 5 3 .',
    ],
    bumbo: ['x..x..x...x..x..', 'x..x..x...x.xx..'],
    caixa: ['....x.......x..x', '....x..-....x.x.'],
    chimbal: ['x-x-x-x-x-x-x-xo'],
    arpejo: ['0 2 4 2 1 3 5 3 0 2 4 6 5 3 1 2', '0 2 4 2 1 3 5 3 6 4 2 0 1 3 5 7'],
    pulso: ['x...x...x...x...', 'x...x...x...x.x.'],
    pad: true,
    niveis: { rhodes: 0.85, baixo: 0.9, bateria: 0.9, arpejo: 0.9, pulso: 0.85, pad: 0.75, vinil: 0.55 },
    limiares: { arpejo: 0.3, pulso: 0, chimbalDobrado: 0.5 },
    corte: [6500, 8500],
    entradaBateria: 0,
    eco: 0.5,
  },

  // Dark web: Mi bemol menor, quase ambiente. Piano grave, aro seco, pad escuro e eco longo.
  darkweb: {
    id: 'darkweb',
    bpm: [62, 70],
    swing: 0.25,
    acordes: [
      { raiz: 39, voz: [54, 58, 61, 65] }, // Ebm9
      { raiz: 35, voz: [51, 54, 58, 65] }, // Bmaj7(#11)
      { raiz: 44, voz: [54, 59, 63, 66] }, // Abm9
      { raiz: 46, voz: [56, 61, 62, 66] }, // Bb7alt
    ],
    compassosPorAcorde: 2,
    rhodes: ['x_______________', '........x_______'],
    rhodesOitava: -12,
    baixo: ['0 _ _ _ _ _ _ _ _ _ _ _ . . . .', '. . . . . . . . 0 _ _ _ _ _ . .'],
    bumbo: ['x...............', 'x.......x.......'],
    caixa: ['........r.......', '........r.....r.'],
    chimbal: ['..-...-...-...-.'],
    arpejo: ['0 . . . 3 . . . . . 2 . . . . .', '. . 5 . . . 1 . . . . . 4 . . .'],
    pulso: ['x.......x.......'],
    pad: true,
    niveis: { rhodes: 0.9, baixo: 0.8, bateria: 0.6, arpejo: 0.55, pulso: 0.7, pad: 1, vinil: 1.2 },
    limiares: { arpejo: 0, pulso: 0.8, chimbalDobrado: NUNCA },
    corte: [1600, 2600],
    entradaBateria: 2,
    eco: 1.5,
  },

  // Relatório: Sol menor reto e focado, comping em semínimas e arpejo de digitação.
  relatorio: {
    id: 'relatorio',
    bpm: [84, 92],
    swing: 0.12,
    acordes: [
      { raiz: 43, voz: [58, 62, 65, 69] }, // Gm9
      { raiz: 39, voz: [55, 58, 62, 65] }, // Ebmaj9
      { raiz: 36, voz: [55, 58, 62, 63] }, // Cm9
      { raiz: 38, voz: [55, 57, 60, 64] }, // D7sus4(9)
    ],
    compassosPorAcorde: 1,
    rhodes: ['x__.x__.x__.x__.'],
    rhodesOitava: 0,
    baixo: ['0 _ . 0 . . 7 . 0 _ . 0 . . 10 .', '0 _ . 0 . . 7 . 0 _ . 12 . 10 7 .'],
    bumbo: ['x.......x.x.....'],
    caixa: ['....x.......x...'],
    chimbal: ['x-x-x-x-x-x-x-x-'],
    arpejo: ['0 . 1 . 2 . 3 . 0 . 1 . 2 . 3 .'],
    pulso: ['x...x...x...x...'],
    pad: false,
    niveis: { rhodes: 0.95, baixo: 0.85, bateria: 0.7, arpejo: 0.6, pulso: 0.7, pad: 0, vinil: 0.6 },
    limiares: { arpejo: 0, pulso: 0.85, chimbalDobrado: NUNCA },
    corte: [6000, 7200],
    entradaBateria: 1,
    eco: 0.75,
  },

  // Final: Si bemol maior, resolução cansada de fim de plantão.
  final: {
    id: 'final',
    bpm: [68, 70],
    swing: 0.22,
    acordes: [
      { raiz: 46, voz: [57, 60, 62, 65] }, // Bbmaj9
      { raiz: 43, voz: [58, 62, 65, 69] }, // Gm9
      { raiz: 39, voz: [55, 58, 62, 65] }, // Ebmaj9
      { raiz: 41, voz: [55, 58, 60, 63] }, // F9sus4
    ],
    compassosPorAcorde: 1,
    rhodes: ['x_______________', 'x_______x_______'],
    rhodesOitava: 0,
    baixo: ['0 _ _ _ _ _ _ _ 7 _ _ _ _ _ . .'],
    bumbo: ['x.........x.....'],
    caixa: ['....x.......x...'],
    chimbal: ['x.x.x.x.x.x.x.x.'],
    pad: true,
    niveis: { rhodes: 1, baixo: 0.75, bateria: 0.5, arpejo: 0, pulso: 0, pad: 0.5, vinil: 1 },
    limiares: { arpejo: NUNCA, pulso: NUNCA, chimbalDobrado: NUNCA },
    corte: [5000, 5000],
    entradaBateria: 4,
    eco: 0.75,
  },
};

export function faixaPorId(id: IdFaixa): Faixa {
  return faixas[id];
}

/** Separa as fichas de um padrão de baixo ou arpejo. */
export function fichas(padrao: string): string[] {
  return padrao.trim().split(/\s+/);
}
