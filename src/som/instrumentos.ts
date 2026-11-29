// Instrumentos sintetizados em Web Audio. Cada nota cria poucos nós e solta tudo ao terminar.
// Nada de arquivo de áudio: piano elétrico em FM, contrabaixo, bateria de ruído e osciladores.

export function hz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/** Liga a limpeza do grafo ao fim da fonte. */
function soltar(fonte: AudioScheduledSourceNode, ...nos: AudioNode[]): void {
  fonte.onended = () => { for (const n of nos) n.disconnect(); };
}

/** Ganho com ataque exponencial e queda suave (setTarget, sem cliques). */
function envelope(ctx: BaseAudioContext, t: number, pico: number, ataque: number, queda: number): GainNode {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, pico), t + ataque);
  g.gain.setTargetAtTime(0.0001, t + ataque, queda / 4);
  return g;
}

/** Buffer de ruído branco (mono), gerado uma vez e reaproveitado. */
export function criarRuido(ctx: BaseAudioContext, segundos = 1.5): AudioBuffer {
  const b = ctx.createBuffer(1, Math.floor(ctx.sampleRate * segundos), ctx.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
}

/** Chiado de vinil: chiado fino, estalos curtos e um "pop" de vez em quando. Toca em laço. */
export function criarVinil(ctx: BaseAudioContext, segundos = 5): AudioBuffer {
  const sr = ctx.sampleRate;
  const b = ctx.createBuffer(2, Math.floor(sr * segundos), sr);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    let suave = 0;
    for (let i = 0; i < d.length; i++) {
      suave = suave * 0.6 + (Math.random() * 2 - 1) * 0.4;
      d[i] = suave * 0.05;
    }
    // estalos: impulsos de poucas amostras com sinal alternado
    const estalos = Math.floor(segundos * 26);
    for (let k = 0; k < estalos; k++) {
      const p = Math.floor(Math.random() * (d.length - 200));
      const forca = Math.pow(Math.random(), 3) * 0.9 + 0.05;
      const largura = 2 + Math.floor(Math.random() * 6);
      for (let j = 0; j < largura; j++) d[p + j] += forca * (j % 2 === 0 ? 1 : -0.7) * (1 - j / largura);
    }
    // pops graves raros
    const pops = Math.max(1, Math.floor(segundos / 2.5));
    for (let k = 0; k < pops; k++) {
      const p = Math.floor(Math.random() * (d.length - 800));
      for (let j = 0; j < 600; j++) d[p + j] += Math.sin(j / 9) * 0.25 * Math.exp(-j / 120);
    }
  }
  return b;
}

/** Resposta ao impulso de uma sala pequena, para o reverb compartilhado. */
export function criarSala(ctx: BaseAudioContext, segundos = 2.2): AudioBuffer {
  const sr = ctx.sampleRate;
  const b = ctx.createBuffer(2, Math.floor(sr * segundos), sr);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    let lp = 0;
    for (let i = 0; i < d.length; i++) {
      const x = i / d.length;
      lp = lp * 0.55 + (Math.random() * 2 - 1) * 0.45; // escurece a cauda
      d[i] = lp * Math.pow(1 - x, 3.2) * (i < sr * 0.01 ? i / (sr * 0.01) : 1);
    }
  }
  return b;
}

/** Curva de saturação leve (tanh) para dar calor de fita. */
export function curvaSaturacao(intensidade = 1.6): Float32Array<ArrayBuffer> {
  const n = 1024;
  const c = new Float32Array(new ArrayBuffer(n * 4));
  const norma = Math.tanh(intensidade);
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * 2 - 1;
    c[i] = Math.tanh(x * intensidade) / norma;
  }
  return c;
}

// Piano elétrico estilo Rhodes: par FM de razão 1 (o "bark") e um brilho agudo curto (o "tine").
export function rhodes(ctx: BaseAudioContext, destino: AudioNode, midi: number, t: number, dur: number, vel: number): void {
  const f = hz(midi) * Math.pow(2, ((Math.random() - 0.5) * 6) / 1200);
  const portador = ctx.createOscillator();
  portador.frequency.value = f;
  const modulador = ctx.createOscillator();
  modulador.frequency.value = f;
  const indice = ctx.createGain();
  // graves pedem menos índice para não embolar
  const brilho = f * (0.9 + vel * 1.4) * (midi < 55 ? 0.6 : 1);
  indice.gain.setValueAtTime(brilho, t);
  indice.gain.setTargetAtTime(f * 0.12, t, 0.18);
  modulador.connect(indice).connect(portador.frequency);

  const queda = 2.6 - Math.min(1.4, (midi - 48) / 24);
  const amp = ctx.createGain();
  const pico = 0.22 * vel;
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(pico, t + 0.006);
  amp.gain.setTargetAtTime(pico * 0.35, t + 0.006, queda * 0.35);
  amp.gain.setTargetAtTime(0.0001, t + dur, 0.09);
  portador.connect(amp).connect(destino);

  // tine: senoide alta e curtíssima
  const tine = ctx.createOscillator();
  tine.frequency.value = f * 7.02;
  const tg = envelope(ctx, t, 0.018 * vel, 0.002, 0.06);
  tine.connect(tg).connect(destino);

  const fim = t + dur + 0.6;
  portador.start(t); modulador.start(t); tine.start(t);
  portador.stop(fim); modulador.stop(fim); tine.stop(t + 0.15);
  soltar(portador, amp, indice, modulador);
  soltar(tine, tg);
}

/** Contrabaixo: seno e triângulo, com uma puxadinha de afinação no ataque. */
export function baixo(ctx: BaseAudioContext, destino: AudioNode, midi: number, t: number, dur: number, vel: number): void {
  const f = hz(midi);
  const filtro = ctx.createBiquadFilter();
  filtro.type = 'lowpass';
  filtro.frequency.setValueAtTime(900, t);
  filtro.frequency.setTargetAtTime(380, t, 0.08);
  const amp = ctx.createGain();
  const pico = 0.55 * vel;
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(pico, t + 0.012);
  amp.gain.setTargetAtTime(pico * 0.55, t + 0.012, 0.25);
  amp.gain.setTargetAtTime(0.0001, t + dur, 0.05);
  filtro.connect(amp).connect(destino);
  const fim = t + dur + 0.3;
  const oscs: OscillatorNode[] = [];
  for (const tipo of ['sine', 'triangle'] as OscillatorType[]) {
    const o = ctx.createOscillator();
    o.type = tipo;
    o.frequency.setValueAtTime(f * 1.015, t);
    o.frequency.exponentialRampToValueAtTime(f, t + 0.05);
    const g = ctx.createGain();
    g.gain.value = tipo === 'sine' ? 1 : 0.35;
    o.connect(g).connect(filtro);
    o.start(t);
    o.stop(fim);
    oscs.push(o);
    soltar(o, g);
  }
  soltar(oscs[0], filtro, amp);
}

export function bumbo(ctx: BaseAudioContext, destino: AudioNode, t: number, vel: number): void {
  const o = ctx.createOscillator();
  o.frequency.setValueAtTime(118, t);
  o.frequency.exponentialRampToValueAtTime(44, t + 0.11);
  const g = envelope(ctx, t, 0.85 * vel, 0.004, 0.34);
  o.connect(g).connect(destino);
  o.start(t);
  o.stop(t + 0.45);
  soltar(o, g);
}

function ruidoFiltrado(ctx: BaseAudioContext, ruido: AudioBuffer, destino: AudioNode, t: number, tipo: BiquadFilterType, freq: number, q: number, pico: number, queda: number): void {
  const r = ctx.createBufferSource();
  r.buffer = ruido;
  const fl = ctx.createBiquadFilter();
  fl.type = tipo;
  fl.frequency.value = freq;
  fl.Q.value = q;
  const g = envelope(ctx, t, pico, 0.002, queda);
  r.connect(fl).connect(g).connect(destino);
  r.start(t, Math.random() * (ruido.duration - queda - 0.2));
  r.stop(t + queda + 0.1);
  soltar(r, fl, g);
}

/** Caixa abafada de lo-fi: ruído em banda e um corpo grave curto. */
export function caixa(ctx: BaseAudioContext, ruido: AudioBuffer, destino: AudioNode, t: number, vel: number): void {
  ruidoFiltrado(ctx, ruido, destino, t, 'bandpass', 1700, 0.7, 0.34 * vel, 0.2);
  const o = ctx.createOscillator();
  o.type = 'triangle';
  o.frequency.setValueAtTime(200, t);
  o.frequency.exponentialRampToValueAtTime(150, t + 0.06);
  const g = envelope(ctx, t, 0.22 * vel, 0.002, 0.08);
  o.connect(g).connect(destino);
  o.start(t);
  o.stop(t + 0.15);
  soltar(o, g);
}

/** Aro (rimshot seco), usado nas faixas mais escuras. */
export function aro(ctx: BaseAudioContext, ruido: AudioBuffer, destino: AudioNode, t: number, vel: number): void {
  ruidoFiltrado(ctx, ruido, destino, t, 'bandpass', 3200, 4, 0.22 * vel, 0.035);
  const o = ctx.createOscillator();
  o.frequency.value = 820;
  const g = envelope(ctx, t, 0.08 * vel, 0.001, 0.03);
  o.connect(g).connect(destino);
  o.start(t);
  o.stop(t + 0.06);
  soltar(o, g);
}

export function chimbal(ctx: BaseAudioContext, ruido: AudioBuffer, destino: AudioNode, t: number, vel: number, aberto: boolean): void {
  ruidoFiltrado(ctx, ruido, destino, t, 'highpass', 7200, 0.6, 0.1 * vel, aberto ? 0.22 : 0.04);
}

/** Pad de duas serras desafinadas por nota; o filtro é do tocador. */
export function pad(ctx: BaseAudioContext, destino: AudioNode, notas: number[], t: number, dur: number, vel: number): void {
  const amp = ctx.createGain();
  const pico = 0.05 * vel;
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(pico, t + Math.min(1.4, dur * 0.4));
  amp.gain.setTargetAtTime(0.0001, t + dur, 0.5);
  amp.connect(destino);
  const fim = t + dur + 2.2;
  let ultimo: OscillatorNode | null = null;
  for (const n of notas) {
    for (const desv of [-7, 7]) {
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = hz(n);
      o.detune.value = desv;
      o.connect(amp);
      o.start(t);
      o.stop(fim);
      ultimo = o;
    }
  }
  if (ultimo) soltar(ultimo, amp);
}

/** Arpejo: quadrada curta, o filtro ressonante é do tocador. */
export function arpejo(ctx: BaseAudioContext, destino: AudioNode, midi: number, t: number, vel: number): void {
  const o = ctx.createOscillator();
  o.type = 'square';
  o.frequency.value = hz(midi);
  const g = envelope(ctx, t, 0.09 * vel, 0.004, 0.14);
  o.connect(g).connect(destino);
  o.start(t);
  o.stop(t + 0.3);
  soltar(o, g);
}

/** Pulso grave: seno entre 38 e 60 Hz com um harmônico para caixinhas pequenas. */
export function pulso(ctx: BaseAudioContext, destino: AudioNode, midi: number, t: number, vel: number): void {
  let f = hz(midi);
  while (f > 60) f /= 2;
  while (f < 38) f *= 2;
  const g = envelope(ctx, t, 0.6 * vel, 0.006, 0.3);
  g.connect(destino);
  const fim = t + 0.45;
  const o = ctx.createOscillator();
  o.frequency.value = f;
  o.connect(g);
  const h = ctx.createOscillator();
  h.type = 'triangle';
  h.frequency.value = f * 2;
  const hg = ctx.createGain();
  hg.gain.value = 0.25;
  h.connect(hg).connect(g);
  o.start(t); h.start(t);
  o.stop(fim); h.stop(fim);
  soltar(o, g);
  soltar(h, hg);
}
