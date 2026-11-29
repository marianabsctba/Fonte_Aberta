// Efeitos curtos e discretos. Tudo passa por um barramento próprio, antes do compressor do mestre.
import { hz, rhodes } from './instrumentos';

export type Efeito = 'clique' | 'notificacao' | 'fato' | 'opsec' | 'mensagem' | 'anotar' | 'tor' | 'final_bom' | 'final_ruim';

interface Kit {
  ctx: AudioContext;
  saida: AudioNode;
  ruido: AudioBuffer;
}

function tom(k: Kit, t: number, freq: number, tipo: OscillatorType, pico: number, ataque: number, queda: number, destino: AudioNode = k.saida): OscillatorNode {
  const o = k.ctx.createOscillator();
  o.type = tipo;
  o.frequency.setValueAtTime(freq, t);
  const g = k.ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(pico, t + ataque);
  g.gain.setTargetAtTime(0.0001, t + ataque, queda / 4);
  o.connect(g).connect(destino);
  o.start(t);
  o.stop(t + ataque + queda + 0.05);
  o.onended = () => g.disconnect();
  return o;
}

function ruido(k: Kit, t: number, tipo: BiquadFilterType, freq: number, q: number, pico: number, queda: number, destino: AudioNode = k.saida): GainNode {
  const r = k.ctx.createBufferSource();
  r.buffer = k.ruido;
  const f = k.ctx.createBiquadFilter();
  f.type = tipo;
  f.frequency.setValueAtTime(freq, t);
  f.Q.value = q;
  const g = k.ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(pico, t + 0.003);
  g.gain.setTargetAtTime(0.0001, t + 0.003, queda / 4);
  r.connect(f).connect(g).connect(destino);
  r.start(t, Math.random() * 0.4);
  r.stop(t + queda + 0.1);
  r.onended = () => { f.disconnect(); g.disconnect(); };
  return g;
}

/** Filtro temporário que se desfaz sozinho depois de um tempo. */
function abafar(k: Kit, corte: number, vida: number): BiquadFilterNode {
  const f = k.ctx.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = corte;
  f.connect(k.saida);
  setTimeout(() => f.disconnect(), (vida + 0.5) * 1000);
  return f;
}

const efeitos: Record<Efeito, (k: Kit, t: number) => void> = {
  // tique seco de tecla de notebook
  clique: (k, t) => {
    ruido(k, t, 'bandpass', 3800, 2.5, 0.12, 0.025);
    tom(k, t, 1500, 'sine', 0.04, 0.001, 0.02);
  },

  // "plim" de chat: duas notas de sino suave, a segunda uma quinta acima
  notificacao: (k, t) => {
    const f = abafar(k, 4200, 0.8);
    tom(k, t, hz(81), 'sine', 0.12, 0.004, 0.35, f);
    tom(k, t, hz(81) * 3.01, 'sine', 0.012, 0.002, 0.08, f);
    tom(k, t + 0.085, hz(88), 'sine', 0.11, 0.004, 0.5, f);
    tom(k, t + 0.085, hz(88) * 3.01, 'sine', 0.01, 0.002, 0.08, f);
  },

  // carimbo no papel e a folha indo para a pasta
  fato: (k, t) => {
    const o = k.ctx.createOscillator();
    o.frequency.setValueAtTime(130, t);
    o.frequency.exponentialRampToValueAtTime(48, t + 0.09);
    const g = k.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.55, t + 0.003);
    g.gain.setTargetAtTime(0.0001, t + 0.003, 0.04);
    o.connect(g).connect(k.saida);
    o.start(t);
    o.stop(t + 0.3);
    o.onended = () => g.disconnect();
    ruido(k, t, 'bandpass', 520, 1.2, 0.35, 0.09);
    ruido(k, t + 0.002, 'highpass', 2500, 0.7, 0.06, 0.04);
    // folha deslizando: ruído com o filtro subindo
    const deslize = ruido(k, t + 0.2, 'bandpass', 1800, 0.9, 0.05, 0.3);
    deslize.gain.cancelScheduledValues(t + 0.2);
    deslize.gain.setValueAtTime(0.0001, t + 0.2);
    deslize.gain.exponentialRampToValueAtTime(0.05, t + 0.3);
    deslize.gain.exponentialRampToValueAtTime(0.0001, t + 0.48);
  },

  // alarme abafado, como se viesse da sala ao lado: três bipes alternados
  opsec: (k, t) => {
    const f = abafar(k, 850, 1.2);
    for (let i = 0; i < 3; i++) {
      const tt = t + i * 0.22;
      tom(k, tt, i % 2 === 0 ? 659 : 554, 'square', 0.07, 0.01, 0.17, f);
    }
    tom(k, t, 82, 'sine', 0.2, 0.01, 0.6);
  },

  // bolha de mensagem recebida: glissando curto para cima
  mensagem: (k, t) => {
    const o = tom(k, t, 420, 'sine', 0.1, 0.006, 0.16);
    o.frequency.exponentialRampToValueAtTime(760, t + 0.07);
    tom(k, t + 0.09, 980, 'sine', 0.035, 0.003, 0.1);
  },

  // lápis riscando o caderno: rajadas de ruído agudo
  anotar: (k, t) => {
    const passadas = [0, 0.07, 0.13, 0.22];
    passadas.forEach((d, i) => ruido(k, t + d, 'bandpass', 3000 + i * 400, 3, 0.05, 0.06));
  },

  // conexão de modem estilizada: tom de linha, handshake chiado e três camadas da cebola
  tor: (k, t) => {
    const f = abafar(k, 2800, 2);
    tom(k, t, 350, 'sine', 0.04, 0.01, 0.2, f);
    tom(k, t, 440, 'sine', 0.04, 0.01, 0.2, f);
    // handshake: serra modulada em frequência, varrendo
    const o = k.ctx.createOscillator();
    o.type = 'sawtooth';
    const m = k.ctx.createOscillator();
    m.frequency.value = 37;
    const mg = k.ctx.createGain();
    mg.gain.value = 300;
    m.connect(mg).connect(o.frequency);
    const t0 = t + 0.22;
    o.frequency.setValueAtTime(1200, t0);
    o.frequency.linearRampToValueAtTime(2100, t0 + 0.25);
    o.frequency.setValueAtTime(980, t0 + 0.26);
    o.frequency.linearRampToValueAtTime(1600, t0 + 0.5);
    const g = k.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.025, t0 + 0.02);
    g.gain.setValueAtTime(0.025, t0 + 0.5);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.6);
    o.connect(g).connect(f);
    o.start(t0); m.start(t0);
    o.stop(t0 + 0.65); m.stop(t0 + 0.65);
    o.onended = () => { g.disconnect(); mg.disconnect(); };
    ruido(k, t0 + 0.1, 'bandpass', 2400, 1.5, 0.035, 0.35, f);
    // três camadas, descendo
    [1320, 990, 740].forEach((fr, i) => tom(k, t0 + 0.68 + i * 0.1, fr, 'triangle', 0.06, 0.004, 0.12, f));
  },

  // final bom: arpejo de Si bemol com nona, subindo devagar no piano elétrico
  final_bom: (k, t) => {
    [58, 62, 65, 69, 72, 74].forEach((n, i) => rhodes(k.ctx, k.saida, n, t + i * 0.11, 1.6 - i * 0.12, 0.7));
  },

  // final ruim: menor descendo, com um baque grave e o último acorde desafinado
  final_ruim: (k, t) => {
    [67, 63, 60, 55].forEach((n, i) => rhodes(k.ctx, k.saida, n, t + i * 0.16, 0.9, 0.65));
    const o = tom(k, t + 0.66, 70, 'sine', 0.4, 0.01, 1.2);
    o.frequency.exponentialRampToValueAtTime(38, t + 1.6);
    [48, 51, 54].forEach((n) => {
      const r = tom(k, t + 0.66, hz(n), 'triangle', 0.05, 0.05, 1.4, abafar(k, 900, 2.2));
      r.detune.value = (Math.random() - 0.5) * 40;
    });
  },
};

export function dispararEfeito(ctx: AudioContext, saida: AudioNode, buffer: AudioBuffer, e: Efeito): void {
  const fn = efeitos[e];
  if (fn) fn({ ctx, saida, ruido: buffer }, ctx.currentTime + 0.01);
}
