// Ponte para o módulo de som (src/som). Se ele não existir, tudo vira silêncio educado.
type Efeito = 'clique' | 'notificacao' | 'fato' | 'opsec' | 'mensagem' | 'anotar' | 'tor' | 'final_bom' | 'final_ruim';
type Faixa = 'capa' | 'investigacao' | 'darkweb' | 'relatorio' | 'final';

interface ModSom {
  iniciarSom?: () => void;
  definirTensao?: (t: number) => void;
  definirVolume?: (v: number) => void;
  volumeAtual?: () => number;
  alternarMudo?: () => boolean;
  tocarEfeito?: (e: Efeito) => void;
  trocarFaixa?: (f: Faixa) => void;
}

const mods = import.meta.glob('../som/index.ts', { eager: true }) as Record<string, ModSom>;
const m: ModSom = Object.values(mods)[0] ?? {};

let iniciado = false;
let mudo = false;
let faixaAtual: Faixa = 'capa';
let ultimaTensao = -1;

export const som = {
  iniciar(): void {
    if (iniciado) return;
    iniciado = true;
    try {
      m.iniciarSom?.();
      m.trocarFaixa?.(faixaAtual);
    } catch (e) {
      console.warn('som', e);
    }
  },
  efeito(e: Efeito): void {
    if (!iniciado) return;
    try { m.tocarEfeito?.(e); } catch { /* sem som */ }
  },
  faixa(f: Faixa): void {
    faixaAtual = f;
    if (!iniciado) return;
    try { m.trocarFaixa?.(f); } catch { /* sem som */ }
  },
  tensao(t: number): void {
    const v = Math.max(0, Math.min(1, t));
    if (Math.abs(v - ultimaTensao) < 0.02) return;
    ultimaTensao = v;
    try { m.definirTensao?.(v); } catch { /* sem som */ }
  },
  mudo(): boolean {
    this.iniciar();
    try { mudo = m.alternarMudo?.() ?? !mudo; } catch { mudo = !mudo; }
    return mudo;
  },
  estaMudo(): boolean {
    return mudo;
  },
};
