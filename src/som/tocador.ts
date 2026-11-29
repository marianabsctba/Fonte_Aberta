// Um tocador executa uma faixa: barramento próprio (para o fade), filtros, eco e camadas com ganho.
// O andamento desliza aos poucos até o alvo, então a aceleração com a tensão não dá tranco.
import { fichas, type Faixa } from './faixas';
import * as I from './instrumentos';

type Camada = 'rhodes' | 'baixo' | 'bateria' | 'arpejo' | 'pulso' | 'pad';

const BASE: Record<Camada, number> = { rhodes: 0.9, baixo: 0.75, bateria: 0.8, arpejo: 0.32, pulso: 0.6, pad: 0.55 };

function lerp(a: number, b: number, x: number): number {
  return a + (b - a) * x;
}

/** Quantos passos a nota dura: ela mesma mais os "_" que vêm em seguida. */
function duracao(seq: readonly string[], i: number): number {
  let n = 1;
  while (i + n < seq.length && seq[i + n] === '_') n++;
  return n;
}

export class Tocador {
  readonly bus: GainNode;
  private readonly ctx: AudioContext;
  private readonly ruido: AudioBuffer;
  private readonly filtro: BiquadFilterNode;
  private readonly g: Record<Camada, GainNode>;
  private readonly tremolo: GainNode;
  private readonly arpFiltro: BiquadFilterNode;
  private readonly padFiltro: BiquadFilterNode;
  private readonly osciladores: OscillatorNode[] = [];
  private readonly nos: AudioNode[] = [];
  private readonly baixoSeq: string[][];
  private readonly arpSeq: string[][];
  private readonly rhodesSeq: string[][];
  private passo = 0;
  private proximo: number;
  private bpm: number;
  private bpmAlvo: number;
  private local = 0;
  /** Momento a partir do qual não agenda mais nada (fim do fade de saída). */
  fim = Infinity;

  constructor(ctx: AudioContext, destino: AudioNode, reverb: AudioNode, readonly faixa: Faixa, ruido: AudioBuffer, inicio: number, fade: number, local: number) {
    this.ctx = ctx;
    this.ruido = ruido;
    this.proximo = inicio;
    this.local = local;
    this.bpm = this.bpmAlvo = lerp(faixa.bpm[0], faixa.bpm[1], local);
    this.baixoSeq = faixa.baixo.map(fichas);
    this.arpSeq = (faixa.arpejo ?? []).map(fichas);
    this.rhodesSeq = faixa.rhodes.map((s) => s.split(''));

    this.bus = ctx.createGain();
    this.bus.gain.setValueAtTime(0, ctx.currentTime);
    this.bus.gain.setValueAtTime(0, inicio);
    this.bus.gain.linearRampToValueAtTime(1, inicio + fade);
    this.filtro = ctx.createBiquadFilter();
    this.filtro.type = 'lowpass';
    this.filtro.Q.value = 0.5;
    this.filtro.frequency.value = lerp(faixa.corte[0], faixa.corte[1], local);
    this.filtro.connect(this.bus);
    this.bus.connect(destino);

    const ganho = (c: Camada, ativo = true): GainNode => {
      const n = ctx.createGain();
      n.gain.value = ativo ? BASE[c] * faixa.niveis[c] : 0;
      n.connect(this.filtro);
      this.nos.push(n);
      return n;
    };
    this.g = {
      rhodes: ganho('rhodes'),
      baixo: ganho('baixo'),
      bateria: ganho('bateria'),
      arpejo: ganho('arpejo', local >= faixa.limiares.arpejo),
      pulso: ganho('pulso', local >= faixa.limiares.pulso),
      pad: ganho('pad'),
    };

    // bateria com o agudo aparado, para soar de amostra velha
    const batLP = ctx.createBiquadFilter();
    batLP.type = 'lowpass';
    batLP.frequency.value = 6500;
    batLP.connect(this.g.bateria);
    this.nos.push(batLP);
    this.batEntrada = batLP;

    // eco com realimentação filtrada (piano e arpejo)
    const atraso = ctx.createDelay(2);
    atraso.delayTime.value = Math.min(1.9, (60 / this.bpm) * faixa.eco);
    const retorno = ctx.createGain();
    retorno.gain.value = faixa.id === 'darkweb' ? 0.48 : 0.32;
    const tom = ctx.createBiquadFilter();
    tom.type = 'lowpass';
    tom.frequency.value = 1700;
    const envioEco = ctx.createGain();
    envioEco.gain.value = 0.22;
    envioEco.connect(atraso);
    atraso.connect(tom);
    tom.connect(retorno);
    retorno.connect(atraso);
    tom.connect(this.filtro);
    const envioRev = ctx.createGain();
    envioRev.gain.value = faixa.id === 'darkweb' ? 0.55 : 0.28;
    envioRev.connect(reverb);
    this.nos.push(atraso, retorno, tom, envioEco, envioRev);

    // tremolo do piano elétrico
    this.tremolo = ctx.createGain();
    this.tremolo.gain.value = 0.86;
    this.tremolo.connect(this.g.rhodes);
    this.tremolo.connect(envioEco);
    this.tremolo.connect(envioRev);
    const lfoT = ctx.createOscillator();
    lfoT.frequency.value = 4.3;
    const profT = ctx.createGain();
    profT.gain.value = 0.14;
    lfoT.connect(profT).connect(this.tremolo.gain);

    this.arpFiltro = ctx.createBiquadFilter();
    this.arpFiltro.type = 'lowpass';
    this.arpFiltro.Q.value = 5;
    this.arpFiltro.frequency.value = 1100 + local * 1600;
    this.arpFiltro.connect(this.g.arpejo);
    this.arpFiltro.connect(envioEco);

    this.padFiltro = ctx.createBiquadFilter();
    this.padFiltro.type = 'lowpass';
    this.padFiltro.Q.value = 1.2;
    const padCorte = faixa.id === 'darkweb' ? 520 : 760;
    this.padFiltro.frequency.value = padCorte;
    this.padFiltro.connect(this.g.pad);
    this.padFiltro.connect(envioRev);
    const lfoP = ctx.createOscillator();
    lfoP.frequency.value = 0.06;
    const profP = ctx.createGain();
    profP.gain.value = padCorte * 0.4;
    lfoP.connect(profP).connect(this.padFiltro.frequency);

    lfoT.start(inicio);
    lfoP.start(inicio);
    this.osciladores.push(lfoT, lfoP);
    this.nos.push(this.bus, this.filtro, this.tremolo, profT, this.arpFiltro, this.padFiltro, profP);
  }

  private readonly batEntrada: AudioNode;

  /** Tensão dentro da faixa (0 a 1): andamento, filtro e camadas. */
  definirLocal(l: number): void {
    const f = this.faixa;
    const agora = this.ctx.currentTime;
    this.local = Math.max(0, Math.min(1, l));
    this.bpmAlvo = lerp(f.bpm[0], f.bpm[1], this.local);
    this.filtro.frequency.setTargetAtTime(lerp(f.corte[0], f.corte[1], this.local), agora, 1.5);
    this.arpFiltro.frequency.setTargetAtTime(1100 + this.local * 1600, agora, 1.5);
    const alvo = (c: 'arpejo' | 'pulso'): void => {
      const v = this.local >= f.limiares[c] ? BASE[c] * f.niveis[c] : 0;
      this.g[c].gain.setTargetAtTime(v, agora, 1.2);
    };
    alvo('arpejo');
    alvo('pulso');
  }

  /** Hora do próximo tempo forte de compasso (para trocar de nível no lugar certo). */
  proximoCompasso(): number {
    const faltam = (16 - (this.passo % 16)) % 16;
    return this.proximo + faltam * (15 / this.bpm);
  }

  bpmAtual(): number {
    return this.bpm;
  }

  /** Agenda os passos até o instante dado. */
  agendar(agora: number, ate: number): void {
    // se a aba travou ou ficou em segundo plano, pula para frente em vez de despejar notas atrasadas
    while (this.proximo < agora - 0.05) {
      this.proximo += 15 / this.bpm;
      this.passo++;
    }
    while (this.proximo < ate && this.proximo < this.fim) {
      this.bpm += (this.bpmAlvo - this.bpm) * 0.03;
      const dur = 15 / this.bpm;
      const swing = this.passo % 2 === 1 ? this.faixa.swing * dur : 0;
      const t = Math.max(agora, this.proximo + swing + (Math.random() - 0.5) * 0.006);
      this.tocarPasso(this.passo, t, dur);
      this.proximo += dur;
      this.passo++;
    }
  }

  /** Começa o fade de saída; depois disso o tocador pode ser descartado. */
  sair(quando: number, fade: number): void {
    const g = this.bus.gain;
    const agora = this.ctx.currentTime;
    g.cancelScheduledValues(agora);
    g.setValueAtTime(g.value, agora);
    g.setValueAtTime(g.value, Math.max(agora, quando));
    g.linearRampToValueAtTime(0, Math.max(agora, quando) + fade);
    this.fim = Math.max(agora, quando) + fade;
  }

  descartar(): void {
    for (const o of this.osciladores) {
      try { o.stop(); } catch { /* já parado */ }
    }
    for (const n of [...this.nos, ...this.osciladores]) n.disconnect();
  }

  private tocarPasso(p: number, t: number, dur: number): void {
    const f = this.faixa;
    const ctx = this.ctx;
    const compasso = Math.floor(p / 16);
    const i = p % 16;
    const acorde = f.acordes[Math.floor(compasso / f.compassosPorAcorde) % f.acordes.length];
    const de = <T>(lista: readonly T[]): T => lista[compasso % lista.length];

    if (f.pad && i === 0 && compasso % f.compassosPorAcorde === 0) {
      I.pad(ctx, this.padFiltro, acorde.voz.map((n) => n - 12), t, dur * 16 * f.compassosPorAcorde, 1);
    }

    const rp = de(this.rhodesSeq);
    if (rp[i] === 'x' || rp[i] === 'X') {
      const passos = duracao(rp, i);
      const vel = (rp[i] === 'X' ? 0.85 : 0.6) + Math.random() * 0.12;
      acorde.voz.forEach((n, k) => {
        const rolo = k * 0.007 + Math.random() * 0.006;
        I.rhodes(ctx, this.tremolo, n + f.rhodesOitava, t + rolo, passos * dur * 0.97, vel * (k === acorde.voz.length - 1 ? 1 : 0.85));
      });
    }

    const bp = de(this.baixoSeq);
    const nb = bp[i];
    if (nb !== undefined && nb !== '.' && nb !== '_') {
      I.baixo(ctx, this.g.baixo, acorde.raiz + Number(nb), t, duracao(bp, i) * dur * 0.92, 0.8 + Math.random() * 0.15);
    }

    if (compasso >= f.entradaBateria) {
      const viradaDeCiclo = compasso % 8 === 7 && i >= 12;
      const b = de(f.bumbo)[i];
      if (b === 'x' || b === 'X') I.bumbo(ctx, this.batEntrada, t, b === 'X' ? 1 : 0.85);
      const c = de(f.caixa)[i];
      if (c === 'x' || c === 'X') I.caixa(ctx, this.ruido, this.batEntrada, t, 0.85 + Math.random() * 0.15);
      else if (c === '-' || (viradaDeCiclo && i % 2 === 1 && f.id !== 'darkweb')) I.caixa(ctx, this.ruido, this.batEntrada, t, 0.25);
      else if (c === 'r') I.aro(ctx, this.ruido, this.batEntrada, t, 0.9);
      const h = de(f.chimbal)[i];
      const humano = 0.85 + Math.random() * 0.2;
      if (h === 'x' || h === 'X') I.chimbal(ctx, this.ruido, this.batEntrada, t, (i % 4 === 0 ? 0.9 : 0.7) * humano, false);
      else if (h === '-') I.chimbal(ctx, this.ruido, this.batEntrada, t, 0.35 * humano, false);
      else if (h === 'o') I.chimbal(ctx, this.ruido, this.batEntrada, t, 0.6 * humano, true);
      else if (i % 2 === 1 && this.local >= f.limiares.chimbalDobrado) I.chimbal(ctx, this.ruido, this.batEntrada, t, 0.28 * humano, false);
    }

    if (this.arpSeq.length && this.local >= f.limiares.arpejo - 0.05) {
      const na = de(this.arpSeq)[i];
      if (na !== undefined && na !== '.' && na !== '_') {
        const k = Number(na);
        const v = acorde.voz;
        const nota = v[k % v.length] + 12 * Math.floor(k / v.length) + 12 + f.rhodesOitava;
        I.arpejo(ctx, this.arpFiltro, nota, t, (i % 4 === 0 ? 1 : 0.75) + Math.random() * 0.1);
      }
    }

    if (f.pulso && this.local >= f.limiares.pulso - 0.05) {
      if (de(f.pulso)[i] === 'x') I.pulso(ctx, this.g.pulso, acorde.raiz, t, i === 0 ? 1 : 0.8);
    }
  }
}
