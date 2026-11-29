// Conteúdo do CódigoHub no caso Maré Baixa (ver docs/biblia.md).
// Repositórios ficam em perfil.extra.repos; commits são posts com titulo = mensagem.
import type { Perfil, Post } from '../../motor/tipos';

const t = (s: string) => `${s.replace(' ', 'T')}:00-03:00`;

const README_ARRASTO = `# rede-de-arrasto 🐙

Scraper **acadêmico** em Python para coletar dados públicos de sites em lote.
Uso estritamente educacional. Confia.

> maré baixa, peixe na rede

## O que faz

- Lê uma lista de alvos (\`alvos.txt\`)
- Puxa páginas em paralelo com \`--threads\`
- Faz retry com backoff (agora faz, depois do commit do timeout)
- Salva tudo em JSON organizado por domínio

## Como usar

\`\`\`
pip install -r requirements.txt
python3 arrasto.py --lista alvos.txt --threads 8
\`\`\`

Respeite o robots.txt e os termos de uso de cada site. Scraping sem autorização pode violar a LGPD e os termos do serviço. Eu avisei.

## Apoie

Gostou? Me pague um café ☕

\`bc1qcafem6xgf8jgdyatwjudas3sqw9qe90h32s3er\`

Feito em SC, com café e pouca supervisão.
`;

const ARRASTO_PY = `#!/usr/bin/env python3
"""rede-de-arrasto: coleta em lote de páginas públicas."""
import argparse
from rede import Rede
from config import carregar

def main():
    ap = argparse.ArgumentParser(description="maré baixa, peixe na rede")
    ap.add_argument("--lista", required=True)
    ap.add_argument("--threads", type=int, default=8)
    args = ap.parse_args()
    cfg = carregar()
    alvos = [l.strip() for l in open(args.lista) if l.strip()]
    print(f"[arrasto] carregando {len(alvos)} alvos...")
    rede = Rede(alvos, threads=args.threads)
    rede.puxar(timeout=cfg.timeout)

if __name__ == "__main__":
    main()
`;

export const perfis: Perfil[] = [
  {
    id: 'gh_tblemes',
    rede: 'codigohub',
    handle: 'tblemes',
    nome: 'Thiago L',
    pessoa: 'thiago',
    retrato: 'thiago',
    suspeito: true,
    bio: 'dev freelancer. python, scraping, automação. café é dependência de produção. 🐙',
    local: 'Santa Catarina, Brasil',
    criadoEm: t('2019-04-02 01:20'),
    seguidores: 23,
    seguindo: 41,
    extra: {
      atividade: 0.55,
      noturno: true,
      repos: [
        {
          id: 'gh_repo_rede_de_arrasto', nome: 'rede-de-arrasto', descricao: 'Scraper acadêmico em Python. maré baixa, peixe na rede.', linguagem: 'Python', estrelas: 7, forks: 2, fixado: true, atualizado: t('2026-11-09 01:18'), topicos: ['scraping', 'python', 'automacao'],
          readme: README_ARRASTO,
          arquivos: [
            { nome: 'arrasto.py', commit: 'fix: timeout do arrasto', quando: t('2026-11-09 01:18'), conteudo: ARRASTO_PY },
            { nome: 'rede.py', commit: 'fix: timeout do arrasto', quando: t('2026-11-09 01:18') },
            { nome: 'config.py', commit: 'feat: config por arquivo', quando: t('2026-10-02 22:40') },
            { nome: 'requirements.txt', commit: 'chore: atualiza dependências', quando: t('2026-09-14 20:05'), conteudo: 'requests==2.32.3\nbeautifulsoup4==4.12.3\ntenacity==9.0.0\n' },
            { nome: 'README.md', commit: 'docs: café', quando: t('2026-08-30 23:59') },
            { nome: '.gitignore', commit: 'primeiro commit', quando: t('2025-06-11 00:30'), conteudo: '__pycache__/\n*.json\nalvos.txt\n.env\n' },
          ],
        },
        {
          id: 'gh_repo_dotfiles', nome: 'dotfiles', descricao: 'meus dotfiles. não copie o .bashrc, ele é feio', linguagem: 'Shell', estrelas: 2, forks: 0, fixado: true, atualizado: t('2026-07-03 21:10'),
          readme: '# dotfiles\n\nConfigurações de terminal, editor e um prompt com polvo.\n\n- `bashrc`: aliases e o prompt\n- `vimrc`: sim, eu uso vim\n',
          arquivos: [
            { nome: 'bashrc', commit: 'prompt com polvo', quando: t('2026-07-03 21:10'), conteudo: "# prompt\nexport PS1='\\u@\\h:\\w\\$ '\nalias cafe='echo ☕'\nalias puxa='python3 ~/rede_de_arrasto/arrasto.py'\n" },
            { nome: 'vimrc', commit: 'primeiro commit', quando: t('2024-01-10 23:00') },
          ],
        },
        {
          id: 'gh_repo_bot_cotacao', nome: 'bot-cotacao', descricao: 'Bot que avisa quando o dólar sobe. Ou seja, todo dia.', linguagem: 'Python', estrelas: 4, forks: 1, fixado: true, atualizado: t('2025-02-18 19:30'),
          readme: '# bot-cotacao\n\nBot simples que consulta uma API pública de câmbio e manda alerta no chat.\n\nFeito pra um cliente de importação. Funciona até a API mudar.\n',
          arquivos: [
            { nome: 'bot.py', commit: 'feat: alerta de alta', quando: t('2025-02-18 19:30') },
            { nome: 'README.md', commit: 'docs', quando: t('2025-02-18 19:31') },
          ],
        },
      ],
    },
  },
  {
    id: 'gh_rafakim',
    rede: 'codigohub',
    handle: 'rafakim',
    nome: 'Rafael Kim',
    pessoa: 'rafa',
    retrato: 'rafa',
    bio: 'Pesquisador de segurança. IoCs públicos, regras YARA, café e paciência. TLP:CLEAR sempre que possível.',
    local: 'São Paulo, Brasil',
    site: 'piu.exemplo/rafakim',
    criadoEm: t('2016-03-21 10:00'),
    seguidores: 1840,
    seguindo: 120,
    extra: {
      atividade: 0.8,
      repos: [
        {
          id: 'gh_repo_iocs_publicos', nome: 'iocs-publicos', descricao: 'Indicadores públicos de campanhas que miram o Brasil. TLP:CLEAR.', linguagem: 'YARA', estrelas: 312, forks: 58, fixado: true, atualizado: t('2026-11-27 09:40'),
          readme: '# iocs-publicos\n\nIndicadores de comprometimento de campanhas observadas no Brasil, todos **TLP:CLEAR**.\n\n## Como usar\n\n- Bloqueie com bom senso: IoC envelhece rápido\n- Confira o contexto antes de sair bloqueando IP de CDN\n- Pull request com fonte é bem-vindo\n\n## Pastas\n\n- `ransomware/`: hashes, domínios, IPs\n- `yara/`: regras\n',
          arquivos: [
            { nome: 'ransomware', pasta: true, commit: 'add: maré baixa, loader novo', quando: t('2026-11-27 09:40') },
            { nome: 'yara', pasta: true, commit: 'regra para loader de setembro', quando: t('2026-09-30 21:00') },
            { nome: 'README.md', commit: 'docs: TLP', quando: t('2025-04-01 12:00') },
          ],
        },
        {
          id: 'gh_repo_notas_dfir', nome: 'notas-dfir', descricao: 'Anotações de resposta a incidente. Sem receita de bolo, com muita lista de verificação.', linguagem: 'Markdown', estrelas: 96, forks: 14, fixado: true, atualizado: t('2026-10-12 15:20'),
          readme: '# notas-dfir\n\nAnotações pessoais de DFIR.\n\n- Preserve antes de analisar\n- Anote horário com fuso\n- Cadeia de custódia não é burocracia, é o que faz a prova valer\n',
          arquivos: [{ nome: 'triagem.md', commit: 'triagem: memória primeiro', quando: t('2026-10-12 15:20') }],
        },
      ],
    },
  },
  {
    id: 'gh_amandacodes',
    rede: 'codigohub',
    handle: 'amandacodes',
    nome: 'Amanda Ribas',
    bio: 'Back-end, TypeScript e receita de bolo de cenoura com cobertura de verdade.',
    local: 'Recife, Brasil',
    criadoEm: t('2020-08-14 09:00'),
    seguidores: 210,
    seguindo: 98,
    extra: {
      atividade: 0.65,
      repos: [
        {
          id: 'gh_repo_receitas_api', nome: 'receitas-api', descricao: 'API REST de receitas. O bolo de cenoura é o endpoint mais acessado.', linguagem: 'TypeScript', estrelas: 48, forks: 9, fixado: true, atualizado: t('2026-11-22 18:00'),
          readme: '# receitas-api\n\nAPI REST de receitas brasileiras.\n\n## Rodando\n\n```\nnpm install\nnpm run dev\n```\n\nO endpoint `/receitas/bolo-de-cenoura` tem cache agressivo por motivos óbvios.\n',
          arquivos: [
            { nome: 'src', pasta: true, commit: 'feat: busca por ingrediente', quando: t('2026-11-22 18:00') },
            { nome: 'package.json', commit: 'chore: deps', quando: t('2026-10-01 10:00') },
            { nome: 'README.md', commit: 'docs', quando: t('2026-03-12 11:00') },
          ],
        },
        {
          id: 'gh_repo_tcc_latex', nome: 'tcc-latex', descricao: 'Modelo de TCC nas normas, porque ninguém merece formatar margem na mão.', linguagem: 'TeX', estrelas: 133, forks: 71, fixado: true, atualizado: t('2025-11-30 23:50'),
          readme: '# tcc-latex\n\nModelo de TCC em LaTeX seguindo as normas brasileiras.\n\nSe compilar de primeira, desconfie.\n',
          arquivos: [{ nome: 'main.tex', commit: 'ajuste de margem (de novo)', quando: t('2025-11-30 23:50') }],
        },
      ],
    },
  },
];

const NOREPLY = 'tblemes@users.noreply.codigohub.exemplo';

const c = (
  id: string, autor: string, data: string, repo: string, hash: string, titulo: string,
  email: string, nomeAutor: string, arquivos: { nome: string; add: number; del: number; diff?: string }[], texto = '',
): Post => ({ id, rede: 'codigohub', autor, data: t(data), titulo, texto, canal: repo, extra: { hash, repo, email, nomeAutor, arquivos } });

export const posts: Post[] = [
  // tblemes/rede-de-arrasto
  c('gh_c_arrasto_01', 'gh_tblemes', '2025-06-11 00:30', 'rede-de-arrasto', '1a77e0c', 'primeiro commit', NOREPLY, 'tblemes', [{ nome: '.gitignore', add: 4, del: 0 }, { nome: 'arrasto.py', add: 31, del: 0 }]),
  c('gh_c_arrasto_02', 'gh_tblemes', '2025-06-12 01:44', 'rede-de-arrasto', '3be4d19', 'feat: threads', NOREPLY, 'tblemes', [{ nome: 'rede.py', add: 58, del: 0 }]),
  c('gh_c_arrasto_03', 'gh_tblemes', '2026-08-30 23:59', 'rede-de-arrasto', '5c02aa8', 'docs: café', NOREPLY, 'tblemes', [{ nome: 'README.md', add: 6, del: 0, diff: '+## Apoie\n+\n+Gostou? Me pague um café ☕\n+\n+`bc1qcafem6xgf8jgdyatwjudas3sqw9qe90h32s3er`' }], 'quem quiser ajudar o projeto acadêmico'),
  c('gh_c_arrasto_04', 'gh_tblemes', '2026-09-14 20:05', 'rede-de-arrasto', 'b81f0e3', 'chore: atualiza dependências', NOREPLY, 'tblemes', [{ nome: 'requirements.txt', add: 3, del: 3 }]),
  c('gh_c_arrasto_05', 'gh_tblemes', '2026-10-02 22:40', 'rede-de-arrasto', 'e44c9d7', 'feat: config por arquivo', NOREPLY, 'tblemes', [{ nome: 'config.py', add: 22, del: 0 }, { nome: 'arrasto.py', add: 3, del: 1 }]),
  c('gh_commit_email', 'gh_tblemes', '2026-11-09 01:18', 'rede-de-arrasto', '9f3c2a1', 'fix: timeout do arrasto', 'thiago.lemes.dev@correio.exemplo', 'Thiago L', [
    { nome: 'rede.py', add: 9, del: 3, diff: '-    def puxar(self, timeout=10):\n-        for alvo in self.alvos:\n-            self._get(alvo, timeout)\n+    @retry(wait=wait_exponential(min=1, max=30), stop=stop_after_attempt(5))\n+    def puxar(self, timeout=30):\n+        # retry sem backoff derrubava tudo, o peixe fugia\n+        for alvo in self.alvos:\n+            self._get(alvo, timeout)' },
    { nome: 'arrasto.py', add: 1, del: 1, diff: '-    rede = Rede(alvos, threads=40)\n+    rede = Rede(alvos, threads=args.threads)' },
  ], 'retry com backoff exponencial, 40 threads era mutirão'),
  // tblemes/dotfiles
  c('gh_c_dotfiles_01', 'gh_tblemes', '2024-01-10 23:00', 'dotfiles', '0d9e112', 'primeiro commit', NOREPLY, 'tblemes', [{ nome: 'vimrc', add: 40, del: 0 }]),
  c('gh_c_dotfiles_02', 'gh_tblemes', '2026-07-03 21:10', 'dotfiles', '7aa31f4', 'prompt com polvo', NOREPLY, 'tblemes', [{ nome: 'bashrc', add: 5, del: 2 }]),
  // tblemes/bot-cotacao
  c('gh_c_bot_01', 'gh_tblemes', '2025-02-18 19:30', 'bot-cotacao', 'c5e8b20', 'feat: alerta de alta', NOREPLY, 'tblemes', [{ nome: 'bot.py', add: 47, del: 0 }]),
  // rafakim
  c('gh_c_rafa_01', 'gh_rafakim', '2026-09-30 21:00', 'iocs-publicos', 'aa01f9e', 'regra para loader de setembro', 'rafakim@users.noreply.codigohub.exemplo', 'Rafael Kim', [{ nome: 'yara/loader_set26.yar', add: 18, del: 0 }]),
  c('gh_c_rafa_02', 'gh_rafakim', '2026-11-27 09:40', 'iocs-publicos', 'd3c0b77', 'add: maré baixa, loader novo', 'rafakim@users.noreply.codigohub.exemplo', 'Rafael Kim', [
    { nome: 'ransomware/mare_baixa.csv', add: 3, del: 0, diff: '+tipo,valor,nota\n+sha256,cfd9c949536fb2720203230dd67480393d7ff587dff789e15d65100861c6f644,loader publicado no paste\n+ip,203.0.113.66,C2 citado na análise' },
  ], 'TLP:CLEAR. Fonte: paste público e análise própria.'),
  c('gh_c_rafa_03', 'gh_rafakim', '2026-10-12 15:20', 'notas-dfir', '6f2e8c1', 'triagem: memória primeiro', 'rafakim@users.noreply.codigohub.exemplo', 'Rafael Kim', [{ nome: 'triagem.md', add: 12, del: 4 }]),
  // amandacodes
  c('gh_c_amanda_01', 'gh_amandacodes', '2026-10-01 10:00', 'receitas-api', '41be6d0', 'chore: deps', 'amanda.ribas@caixapostal.exemplo', 'Amanda Ribas', [{ nome: 'package.json', add: 4, del: 4 }]),
  c('gh_c_amanda_02', 'gh_amandacodes', '2026-11-22 18:00', 'receitas-api', '8e7d3aa', 'feat: busca por ingrediente', 'amanda.ribas@caixapostal.exemplo', 'Amanda Ribas', [{ nome: 'src/busca.ts', add: 64, del: 2 }]),
  c('gh_c_amanda_03', 'gh_amandacodes', '2025-11-30 23:50', 'tcc-latex', 'f02c991', 'ajuste de margem (de novo)', 'amanda.ribas@caixapostal.exemplo', 'Amanda Ribas', [{ nome: 'main.tex', add: 1, del: 1 }]),
];
