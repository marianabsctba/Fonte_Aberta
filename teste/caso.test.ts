// Robô do Fonte Aberta: confere que toda pista existe, que todo fato é alcançável
// e que cada final do relatório pode ser obtido.
import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { casoMare } from '../src/caso/mare';
import { casoTutorial } from '../src/caso/tutorial';
import { relatorioMare } from '../src/caso/mare/relatorio';
import { relatorioTutorial } from '../src/caso/tutorial/relatorio';
import { _avaliarParaTeste, anotar, carregarCaso, est, registrarConsulta, marcarVisto } from '../src/motor/estado';
import type { Caso, Gatilho } from '../src/motor/tipos';
import type { RespostasRel } from '../src/motor/relatorio';

function coletar(g: Gatilho, saida: Gatilho[]): void {
  if (g.tipo === 'todos' || g.tipo === 'algum') g.de.forEach((x) => coletar(x, saida));
  else saida.push(g);
}

function idsDoCaso(c: Caso): Set<string> {
  return new Set([
    ...c.posts.map((p) => p.id), ...c.perfis.map((p) => p.id), ...c.arquivos.map((a) => a.id),
    ...c.onion.map((o) => o.id), ...c.pessoas.map((p) => p.id), ...c.seletores.map((s) => s.id),
  ]);
}

function midias(c: Caso): Set<string> {
  return new Set(c.posts.flatMap((p) => (p.midia ?? []).map((m) => m.id)));
}

/** Joga tudo que os gatilhos pedem e devolve o estado */
function jogarTudo(c: Caso): void {
  carregarCaso(c, true);
  const folhas: Gatilho[] = [];
  c.fatos.forEach((f) => coletar(f.gatilho, folhas));
  for (const g of folhas) {
    if (g.tipo === 'ver') marcarVisto(g.alvo);
    if (g.tipo === 'ferramenta') registrarConsulta(g.ferramenta, g.consulta);
    if (g.tipo === 'anotar') anotar(c.seletores.find((s) => s.id === g.seletor)!.valor, 'robô');
  }
  _avaliarParaTeste();
}

for (const c of [casoTutorial, casoMare]) {
  describe(`caso ${c.id}`, () => {
    it('ids únicos', () => {
      const todos = [...c.posts.map((p) => p.id), ...c.perfis.map((p) => p.id)];
      const dup = todos.filter((x, i) => todos.indexOf(x) !== i);
      expect(dup).toEqual([]);
      const ms = c.posts.flatMap((p) => (p.midia ?? []).map((m) => m.id));
      expect(ms.filter((x, i) => ms.indexOf(x) !== i)).toEqual([]);
    });

    it('todo post tem autor existente', () => {
      const perfis = new Set(c.perfis.map((p) => p.id));
      expect(c.posts.filter((p) => !perfis.has(p.autor)).map((p) => p.id)).toEqual([]);
    });

    it('gatilhos apontam para coisas que existem', () => {
      const ids = idsDoCaso(c);
      const ms = midias(c);
      const faltando: string[] = [];
      for (const f of c.fatos) {
        const folhas: Gatilho[] = [];
        coletar(f.gatilho, folhas);
        for (const g of folhas) {
          if (g.tipo === 'ver' && !ids.has(g.alvo)) faltando.push(`${f.id}: ver ${g.alvo}`);
          if (g.tipo === 'ferramenta' && (g.ferramenta === 'exif' || g.ferramenta === 'reversa') && !ms.has(g.consulta)) faltando.push(`${f.id}: mídia ${g.consulta}`);
          if (g.tipo === 'fato' && !c.fatos.some((x) => x.id === g.fato)) faltando.push(`${f.id}: fato ${g.fato}`);
        }
      }
      expect(faltando).toEqual([]);
    });

    it('ferramentas têm os dados que os fatos consultam', () => {
      const d = c.ferramentas;
      const faltando: string[] = [];
      for (const f of c.fatos) {
        const folhas: Gatilho[] = [];
        coletar(f.gatilho, folhas);
        for (const g of folhas) {
          if (g.tipo !== 'ferramenta') continue;
          const q = g.consulta.toLowerCase();
          const tem = {
            whois: () => q in d.whois, certs: () => q in d.certs, dns: () => q in d.dns || Object.values(d.dns).flat().some((r) => r.valor === q),
            wayback: () => q in d.wayback, vazamentos: () => q in d.vazamentos, blockchain: () => g.consulta in d.carteiras,
            hash: () => q in d.hashes, exif: () => true, reversa: () => true, usuarios: () => true, buscador: () => true, decodificador: () => true,
          }[g.ferramenta]();
          if (!tem) faltando.push(`${f.id}: ${g.ferramenta} ${g.consulta}`);
        }
      }
      expect(faltando).toEqual([]);
    });

    it('mensagens condicionadas usam fatos existentes', () => {
      expect(c.mensagens.filter((m) => m.seFato && !c.fatos.some((f) => f.id === m.seFato)).length).toBe(0);
    });

    it('o robô descobre todos os fatos', () => {
      jogarTudo(c);
      const faltam = c.fatos.filter((f) => !est().fatos.includes(f.id)).map((f) => f.id);
      expect(faltam).toEqual([]);
    });
  });
}

describe('finais do Maré Baixa', () => {
  const base = (): RespostasRel => ({
    tlp: 'TLP:AMBER+STRICT',
    bluf: 'O Maré Baixa (Kraken, Thiago Bastos Lemes) vai entrar pela vpn-old com a conta svc_vpn_backup vendida pelo insider. Desligar a vpn-old agora.',
    respostas: { operador: 's_kraken', identidade: 'thiago', vetor: 'vpnold', iab: 's_balcao', insider: 'wellington', mandante: 'grupo' },
    confianca: { operador: 'muito_provavel', identidade: 'muito_provavel', vetor: 'quase_certo', insider: 'provavel', mandante: 'provavel' },
    iocs: ['s_onion_vaz', 's_hash_loader', 's_ip_c2', 's_carteira_resgate'],
    attack: ['T1133', 'T1078', 'T1486', 'T1498'],
    recomendacoes: ['desligar', 'mfa', 'bloquear', 'backup', 'autoridade', 'insider_rh'],
  });
  const final = (mut: (r: RespostasRel) => void, todosFatos = true) => {
    if (todosFatos) jogarTudo(casoMare);
    else carregarCaso(casoMare, true);
    const r = base();
    mut(r);
    return relatorioMare.avaliar(r);
  };

  it('prisão', () => expect(final(() => {}).final).toBe('prisao'));
  it('secreto', () => {
    const av = final((r) => { r.respostas.mandante = 'otavio'; });
    expect(av.final).toBe('secreto');
    expect(av.nota).toBeGreaterThan(80);
  });
  it('mandante sem prova não dá o secreto', () => expect(final((r) => { r.respostas.mandante = 'otavio'; }, false).final).toBe('prisao'));
  it('insider', () => expect(final((r) => { r.respostas.identidade = 'indeterminado'; }).final).toBe('insider'));
  it('evitado', () => expect(final((r) => { r.respostas.identidade = 'indeterminado'; r.respostas.insider = 'debora'; }).final).toBe('evitado'));
  it('inocente', () => expect(final((r) => { r.respostas.identidade = 'chico'; }).final).toBe('inocente'));
  it('ninguém leu', () => expect(final((r) => { r.bluf = ''; }).final).toBe('ninguem_leu'));
  it('às escuras', () => expect(final((r) => { r.respostas.vetor = 'phishing'; }).final).toBe('escuras'));
  it('escuras sem desligar a vpn', () => expect(final((r) => { r.recomendacoes = ['mfa']; }).final).toBe('escuras'));
});

describe('finais do tutorial', () => {
  it('bom e ruim', () => {
    jogarTudo(casoTutorial);
    const r: RespostasRel = { tlp: 'TLP:AMBER', bluf: 'É golpe: não pague.', respostas: { golpe: 'golpe', recebedor: 'anderson' }, confianca: {}, iocs: [], attack: [], recomendacoes: ['nao_pagar', 'denunciar', 'bo'] };
    expect(relatorioTutorial.avaliar(r).final).toBe('golpe_ok');
    r.respostas.golpe = 'talvez';
    expect(relatorioTutorial.avaliar(r).final).toBe('golpe_ruim');
  });
});

describe('texto', () => {
  it('nenhum travessão no código', () => {
    const achados: string[] = [];
    const andar = (dir: string) => {
      for (const n of readdirSync(dir)) {
        const p = join(dir, n);
        if (statSync(p).isDirectory()) andar(p);
        else if (/\.(ts|css|html|md)$/.test(n) && /[–—]/.test(readFileSync(p, 'utf8'))) achados.push(p);
      }
    };
    andar('src');
    andar('docs');
    expect(achados).toEqual([]);
  });
});

describe('relatório sem resposta escrachada', () => {
  const certas: Record<string, string[]> = { vetor: ['vpnold'] };
  const recCertas = ['desligar', 'mfa', 'bloquear', 'backup', 'autoridade', 'insider_rh'];
  it('a alternativa certa nunca é a mais comprida', () => {
    for (const p of relatorioMare.perguntas) {
      const ids = certas[p.id];
      if (!ids) continue;
      const fixas = p.opcoes.filter((o) => o.id !== 'indeterminado');
      const maior = Math.max(...fixas.map((o) => o.rotulo.length));
      for (const id of ids) expect(fixas.find((o) => o.id === id)!.rotulo.length).toBeLessThan(maior);
    }
    const maiorRec = Math.max(...relatorioMare.recomendacoes.map((r) => r.rotulo.length));
    const recsCertas = relatorioMare.recomendacoes.filter((r) => recCertas.includes(r.id));
    expect(recsCertas.every((r) => r.rotulo.length < maiorRec)).toBe(true);
  });
  it('alternativas com tamanho parecido (nenhuma passa de 1,5x a menor)', () => {
    for (const lista of [relatorioMare.perguntas.find((p) => p.id === 'vetor')!.opcoes.filter((o) => o.id !== 'indeterminado'), relatorioMare.recomendacoes]) {
      const t = lista.map((o) => o.rotulo.length);
      expect(Math.max(...t) / Math.min(...t)).toBeLessThan(1.5);
    }
  });
  it('fatos não concluem: nenhum título afirma quem é quem', () => {
    const proibidos = /\b(é o|é a|culpad|inocente|insider|mandante|plantad|encomend)/i;
    expect(casoMare.fatos.filter((f) => proibidos.test(`${f.titulo} ${f.texto}`)).map((f) => f.id)).toEqual([]);
  });
});
