// Trilha sonora e efeitos do Fonte Aberta, tudo procedural em Web Audio.
// Agendamento com antecedência: um temporizador leve acorda de tempos em tempos e marca
// no relógio do áudio as notas da janela seguinte, sem nunca travar a aba.
import { dispararEfeito, type Efeito } from './efeitos';
import { faixaPorId, type IdFaixa } from './faixas';
import { criarRuido, criarSala, criarVinil, curvaSaturacao } from './instrumentos';
import { Tocador } from './tocador';

type FaixaPublica = 'capa' | 'investigacao' | 'darkweb' | 'relatorio' | 'final';

const CHAVE = 'fonte-aberta:som';
const VOLUME_INICIAL = 0.6;
const ANTECEDENCIA = 0.3; // segundos agendados à frente
const INTERVALO_MS = 60;
const FADE_FAIXA = 2.2; // troca de tela
const FADE_NIVEL = 1.4; // troca de nível de tensão, no tempo forte

// Faixas de tensão de cada nível da investigação (com folga para não ficar pulando).
const NIVEIS: { id: IdFaixa; de: number; ate: number }[] = [
  { id: 'inv1', de: 0, ate: 0.35 },
  { id: 'inv2', de: 0.35, ate: 0.7 },
  { id: 'inv3', de: 0.7, ate: 1 },
];
const HISTERESE = 0.03;

interface Grafo {
  ctx: AudioContext;
  musica: GainNode;
  efeitos: GainNode;
  reverb: GainNode;
  vinil: GainNode;
  volume: GainNode;
  ruido: AudioBuffer;
}

let grafo: Grafo | null = null;
let timer: ReturnType<typeof setInterval> | null = null;
const tocadores: Tocador[] = [];
let atual: Tocador | null = null;

let faixaPedida: FaixaPublica = 'capa';
let tensao = 0;
let nivel = 0;
const prefs = lerPreferencias();
let volume = prefs.volume;
let mudo = prefs.mudo;

function lerPreferencias(): { volume: number; mudo: boolean } {
  try {
    const bruto = localStorage.getItem(CHAVE);
    if (bruto) {
      const p = JSON.parse(bruto) as { volume?: unknown; mudo?: unknown };
      const v = typeof p.volume === 'number' && p.volume >= 0 && p.volume <= 1 ? p.volume : VOLUME_INICIAL;
      return { volume: v, mudo: p.mudo === true };
    }
  } catch { /* sem armazenamento */ }
  return { volume: VOLUME_INICIAL, mudo: false };
}

function gravarPreferencias(): void {
  try { localStorage.setItem(CHAVE, JSON.stringify({ volume, mudo })); } catch { /* sem armazenamento */ }
}

function limitar(x: number): number {
  return Number.isFinite(x) ? Math.max(0, Math.min(1, x)) : 0;
}

/** Curva perceptiva: o meio do controle soa como meio volume. */
function ganhoDoVolume(): number {
  return mudo ? 0 : Math.pow(volume, 1.7) * 0.9;
}

function aplicarVolume(): void {
  if (!grafo) return;
  const g = grafo.volume.gain;
  g.setTargetAtTime(ganhoDoVolume(), grafo.ctx.currentTime, 0.05);
}

function montarGrafo(): Grafo | null {
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  const ctx = new Ctor({ latencyHint: 'playback' });

  // mestre: compressor suave, limitador e só depois o volume do jogador
  const mix = ctx.createGain();
  mix.gain.value = 0.8;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -20;
  comp.knee.value = 12;
  comp.ratio.value = 3;
  comp.attack.value = 0.01;
  comp.release.value = 0.25;
  const lim = ctx.createDynamicsCompressor();
  lim.threshold.value = -3;
  lim.knee.value = 0;
  lim.ratio.value = 20;
  lim.attack.value = 0.002;
  lim.release.value = 0.1;
  const vol = ctx.createGain();
  vol.gain.value = 0;
  mix.connect(comp).connect(lim).connect(vol).connect(ctx.destination);

  // música: saturação leve de fita e um corte de agudo geral (nada estridente)
  const musica = ctx.createGain();
  const sat = ctx.createWaveShaper();
  sat.curve = curvaSaturacao(1.4);
  sat.oversample = '2x';
  const lofi = ctx.createBiquadFilter();
  lofi.type = 'lowpass';
  lofi.frequency.value = 9000;
  const corpo = ctx.createBiquadFilter();
  corpo.type = 'highpass';
  corpo.frequency.value = 32;
  musica.connect(sat).connect(lofi).connect(corpo).connect(mix);

  const reverb = ctx.createGain();
  const sala = ctx.createConvolver();
  sala.buffer = criarSala(ctx);
  const retorno = ctx.createGain();
  retorno.gain.value = 0.5;
  reverb.connect(sala).connect(retorno).connect(mix);

  // vinil em laço permanente, nível conforme a faixa
  const vinil = ctx.createGain();
  vinil.gain.value = 0;
  const vinilFonte = ctx.createBufferSource();
  vinilFonte.buffer = criarVinil(ctx);
  vinilFonte.loop = true;
  const vinilHP = ctx.createBiquadFilter();
  vinilHP.type = 'highpass';
  vinilHP.frequency.value = 350;
  const vinilLP = ctx.createBiquadFilter();
  vinilLP.type = 'lowpass';
  vinilLP.frequency.value = 6500;
  vinilFonte.connect(vinilHP).connect(vinilLP).connect(vinil).connect(mix);
  vinilFonte.start();

  const efeitos = ctx.createGain();
  efeitos.gain.value = 0.85;
  efeitos.connect(mix);

  return { ctx, musica, efeitos, reverb, vinil, volume: vol, ruido: criarRuido(ctx) };
}

/** Nível da investigação para a tensão atual, com histerese. */
function atualizarNivel(): void {
  while (nivel < NIVEIS.length - 1 && tensao >= NIVEIS[nivel].ate + HISTERESE) nivel++;
  while (nivel > 0 && tensao < NIVEIS[nivel].de - HISTERESE) nivel--;
}

function idResolvido(): IdFaixa {
  if (faixaPedida === 'investigacao') {
    atualizarNivel();
    return NIVEIS[nivel].id;
  }
  return faixaPedida;
}

function tensaoLocal(id: IdFaixa): number {
  const n = NIVEIS.find((x) => x.id === id);
  if (!n) return tensao;
  return limitar((tensao - n.de) / (n.ate - n.de));
}

/** Garante que está tocando a faixa certa; troca com fade se precisar. */
function sincronizar(): void {
  if (!grafo) return;
  const id = idResolvido();
  if (atual && atual.faixa.id === id) {
    atual.definirLocal(tensaoLocal(id));
    return;
  }
  const { ctx } = grafo;
  const agora = ctx.currentTime;
  const ehNivel = !!atual && atual.faixa.id.startsWith('inv') && id.startsWith('inv');
  let inicio = agora + 0.06;
  let fade = FADE_FAIXA;
  if (atual && ehNivel) {
    // troca de nível no próximo tempo forte, para o groove não tropeçar
    inicio = Math.min(atual.proximoCompasso(), agora + 3);
    fade = FADE_NIVEL;
  }
  // no nível, o antigo some até o tempo forte e o novo entra nele; na troca de tela, cruzam
  if (atual) atual.sair(ehNivel ? Math.max(agora, inicio - fade) : agora, ehNivel ? Math.max(0.05, Math.min(fade, inicio - agora)) : fade);
  const novo = new Tocador(ctx, grafo.musica, grafo.reverb, faixaPorId(id), grafo.ruido, inicio, ehNivel ? 0.25 : fade, tensaoLocal(id));
  tocadores.push(novo);
  atual = novo;
  grafo.vinil.gain.setTargetAtTime(0.055 * novo.faixa.niveis.vinil, agora, 1);
}

function tique(): void {
  if (!grafo) return;
  const agora = grafo.ctx.currentTime;
  for (let i = tocadores.length - 1; i >= 0; i--) {
    const tc = tocadores[i];
    if (tc !== atual && agora > tc.fim + 1) {
      tc.descartar();
      tocadores.splice(i, 1);
      continue;
    }
    tc.agendar(agora, agora + ANTECEDENCIA);
  }
}

function retomar(): void {
  if (grafo && grafo.ctx.state !== 'running') grafo.ctx.resume().catch(() => { /* o navegador recusou */ });
}

export function iniciarSom(): void {
  if (!grafo) {
    try {
      grafo = montarGrafo();
    } catch {
      grafo = null;
    }
    if (!grafo) return;
    aplicarVolume();
    sincronizar();
    timer = setInterval(tique, INTERVALO_MS);
    tique();
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) { retomar(); tique(); }
    });
  }
  if (timer === null) timer = setInterval(tique, INTERVALO_MS);
  retomar();
}

export function definirTensao(t: number): void {
  tensao = limitar(t);
  sincronizar();
}

export function definirVolume(v: number): void {
  volume = limitar(v);
  if (volume > 0 && mudo) mudo = false;
  gravarPreferencias();
  aplicarVolume();
}

export function volumeAtual(): number {
  return volume;
}

export function alternarMudo(): boolean {
  mudo = !mudo;
  gravarPreferencias();
  aplicarVolume();
  return mudo;
}

export function tocarEfeito(e: Efeito): void {
  if (!grafo || mudo) return;
  retomar();
  try {
    dispararEfeito(grafo.ctx, grafo.efeitos, grafo.ruido, e);
  } catch { /* efeito é enfeite: nunca derruba o jogo */ }
}

export function trocarFaixa(f: FaixaPublica): void {
  faixaPedida = f;
  sincronizar();
}
