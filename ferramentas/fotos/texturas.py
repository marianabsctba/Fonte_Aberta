# Texturas 2D das fotos (telas, rótulos, placas, slides), desenhadas com PIL no Windows.
# Uso: py -3.12 texturas.py <pasta_saida> [nomes...]   (sem nomes, gera todas)
# Depois: scp da pasta para /opt/fonte-aberta/fotos/tex na besafe2.
import math, os, random, sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont

SAIDA = sys.argv[1] if len(sys.argv) > 1 else "tex"
SO = set(sys.argv[2:])
os.makedirs(SAIDA, exist_ok=True)
F = "C:/Windows/Fonts/"


def fonte(nome, tam):
    return ImageFont.truetype(F + nome, tam)


UI, UIB, UIL = "segoeui.ttf", "segoeuib.ttf", "segoeuil.ttf"
MONO, MONOB = "consola.ttf", "consolab.ttf"
MAO, MAOB = "segoepr.ttf", "segoeprb.ttf"
GIZ = "Inkfree.ttf"
EMOJI = "seguiemj.ttf"
TEX = {}


def tex(f):
    TEX[f.__name__] = f
    return f


def salvar(im, nome):
    im.save(os.path.join(SAIDA, nome + ".png"))
    print("ok", nome, im.size)


def centro(d, xy, txt, ft, fill, anchor="mm"):
    d.text(xy, txt, font=ft, fill=fill, anchor=anchor)


def ruido(im, forca=6, seed=1):
    rnd = random.Random(seed)
    px = im.load()
    w, h = im.size
    for _ in range(w * h // 6):
        x, y = rnd.randrange(w), rnd.randrange(h)
        p = px[x, y]
        k = rnd.randint(-forca, forca)
        px[x, y] = tuple(max(0, min(255, c + k)) for c in p[:3]) + tuple(p[3:])
    return im


# ------------------------------------------------------------------ peças comuns

def manati(d, cx, cy, r, cor="#dfe9f0"):
    """Peixe-boi estilizado (silhueta) dentro de um círculo de raio r."""
    d.ellipse((cx - r * 0.62, cy - r * 0.30, cx + r * 0.40, cy + r * 0.30), fill=cor)
    d.ellipse((cx + r * 0.22, cy - r * 0.24, cx + r * 0.62, cy + r * 0.20), fill=cor)
    d.polygon([(cx - r * 0.55, cy), (cx - r * 0.86, cy - r * 0.30), (cx - r * 0.92, cy + r * 0.28)], fill=cor)
    d.ellipse((cx - r * 0.86 - r * 0.12, cy - r * 0.18, cx - r * 0.70, cy + r * 0.24), fill=cor)
    d.polygon([(cx + r * 0.05, cy + r * 0.2), (cx + r * 0.22, cy + r * 0.48), (cx + r * 0.28, cy + r * 0.2)], fill=cor)
    d.ellipse((cx + r * 0.44, cy - r * 0.10, cx + r * 0.50, cy - r * 0.04), fill="#1b2a38")


def barra_tarefas(im, hora, data, escuro=True, alt=48):
    w, h = im.size
    d = ImageDraw.Draw(im)
    d.rectangle((0, h - alt, w, h), fill="#1c1f26" if escuro else "#e8ecf2")
    cor = "#f2f4f8" if escuro else "#111"
    # botão iniciar genérico (quatro quadradinhos não, um losango) e ícones
    d.rounded_rectangle((14, h - alt + 10, 42, h - 10), 6, fill="#5b8def")
    for i, c in enumerate(["#f0b429", "#9b6dff", "#3ccf91", "#e5534b", "#46b1ff"]):
        x = 70 + i * 48
        d.rounded_rectangle((x, h - alt + 10, x + 28, h - 10), 6, fill=c)
    ft = fonte(UI, int(alt * 0.36))
    d.text((w - 18, h - alt * 0.70), hora, font=ft, fill=cor, anchor="rm")
    d.text((w - 18, h - alt * 0.30), data, font=ft, fill=cor, anchor="rm")
    return im


# ------------------------------------------------------------------ texturas

@tex
def discordia():
    W, H = 1920, 1080
    im = Image.new("RGB", (W, H), "#313338")
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 92, H), fill="#1e1f22")
    d.rectangle((92, 0, 92 + 300, H), fill="#2b2d31")
    d.rectangle((W - 300, 0, W, H), fill="#2b2d31")
    # servidores
    cores = ["#5865f2", "#3ba55c", "#faa61a", "#ed4245", "#eb459e", "#7289da"]
    y = 16
    d.rounded_rectangle((18, y, 74, y + 56), 18, fill="#5865f2"); y += 76
    d.line((30, y - 8, 62, y - 8), fill="#3f4147", width=3)
    for i in range(7):
        if i == 2:
            # peixe-boi selecionado: indicador branco e ícone grande
            d.rounded_rectangle((0, y + 4, 6, y + 52), 3, fill="#ffffff")
            d.rounded_rectangle((16, y, 76, y + 60), 20, fill="#1fa3b5")
            manati(d, 46, y + 30, 26)
            y += 78
            continue
        d.ellipse((18, y, 74, y + 56), fill=cores[i % len(cores)])
        d.text((46, y + 28), "ABCDEFG"[i], font=fonte(UIB, 24), fill="white", anchor="mm")
        y += 76
    # canais
    d.text((112, 28), "Peixe Boi Cheats", font=fonte(UIB, 26), fill="#f2f3f5")
    d.line((92, 74, 392, 74), fill="#1f2023", width=2)
    yy = 96
    ftc = fonte(UI, 22)
    for cat, canais in (("INFORMAÇÕES", ["regras", "anuncios"]), ("GERAL", ["geral", "dev", "memes", "off-topic"]), ("LOJA", ["vendas", "suporte", "logs"]), ("VOZ", ["Sala 1", "madrugada"])):
        d.text((110, yy), cat, font=fonte(UIB, 16), fill="#949ba4"); yy += 30
        for c in canais:
            if c == "dev":
                d.rounded_rectangle((102, yy - 4, 384, yy + 30), 6, fill="#404249")
            pre = "🔊 " if cat == "VOZ" else "# "
            d.text((116, yy), pre.strip() if cat == "VOZ" else "#", font=ftc, fill="#80848e")
            d.text((146, yy), c, font=ftc, fill="#f2f3f5" if c == "dev" else "#949ba4"); yy += 38
        yy += 14
    # chat
    d.text((420, 24), "#  dev", font=fonte(UIB, 26), fill="#f2f3f5")
    d.line((392, 74, W - 300, 74), fill="#1f2023", width=2)
    msgs = [("tlemes", "#9b6dff", "subi o fix do timeout, testa ai"), ("bagre", "#3ba55c", "pq msm deu timeout?"),
            ("tlemes", "#9b6dff", "proxy caindo kkkkj"), ("cavala", "#faa61a", "slk, rodou aqui"),
            ("tlemes", "#9b6dff", "maré baixa, peixe na rede"), ("bagre", "#3ba55c", "kkkkkkk"),
            ("tainha", "#ed4245", "alguém tem o build novo?"), ("tlemes", "#9b6dff", "amanhã")]
    yy = 110
    for nome, cor, txt in msgs:
        d.ellipse((420, yy, 468, yy + 48), fill=cor)
        d.text((486, yy), nome, font=fonte(UIB, 22), fill=cor)
        d.text((486 + d.textlength(nome, font=fonte(UIB, 22)) + 12, yy + 4), "hoje às 22:3" + str(len(txt) % 9), font=fonte(UI, 16), fill="#949ba4")
        d.text((486, yy + 28), txt, font=fonte(UI, 22), fill="#dbdee1")
        yy += 104
    d.rounded_rectangle((420, H - 86, W - 320, H - 30), 10, fill="#383a40")
    d.text((446, H - 58), "Conversar em #dev", font=fonte(UI, 22), fill="#6d6f78", anchor="lm")
    # membros
    d.text((W - 280, 96), "ONLINE - 5", font=fonte(UIB, 16), fill="#949ba4")
    for i, n in enumerate(["tlemes", "bagre", "cavala", "tainha", "robalo"]):
        y = 136 + i * 56
        d.ellipse((W - 280, y, W - 240, y + 40), fill=cores[i])
        d.text((W - 226, y + 20), n, font=fonte(UI, 22), fill="#dbdee1", anchor="lm")
    salvar(im, "discordia")


@tex
def ide():
    W, H = 1920, 1080
    im = Image.new("RGB", (W, H), "#1e1e1e")
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, W, 36), fill="#323233")
    d.rectangle((0, 36, 60, H), fill="#2c2c2c")
    d.rectangle((60, 36, 380, H), fill="#252526")
    for i, n in enumerate(["rede_de_arrasto", "  arrasto.py", "  proxies.py", "  rede.py", "  README.md", "  requirements.txt"]):
        d.text((76, 60 + i * 34), n, font=fonte(UI, 20), fill="#cccccc")
    linhas = ["import asyncio", "import aiohttp", "from rede import Rede", "", "TIMEOUT = 30  # fix: timeout do arrasto", "",
              "async def puxar(sessao, url):", "    try:", "        async with sessao.get(url, timeout=TIMEOUT) as r:",
              "            return await r.text()", "    except asyncio.TimeoutError:", "        return None", "",
              "async def arrastar(alvos):", "    rede = Rede()", "    async with aiohttp.ClientSession() as s:",
              "        for alvo in alvos:", "            pagina = await puxar(s, alvo)", "            rede.jogar(pagina)",
              "    return rede.recolher()", "", "if __name__ == '__main__':", "    asyncio.run(arrastar(carregar()))"]
    ft = fonte(MONO, 24)
    cores = {"import": "#c586c0", "from": "#c586c0", "async": "#569cd6", "def": "#569cd6", "return": "#c586c0", "try": "#c586c0", "except": "#c586c0", "for": "#c586c0", "if": "#c586c0", "with": "#c586c0"}
    for i, l in enumerate(linhas):
        y = 56 + i * 38
        d.text((400, y), f"{i + 1:>3}", font=ft, fill="#858585")
        x = 470
        for pal in l.split(" "):
            c = cores.get(pal.strip(":"), "#9cdcfe" if pal[:1].islower() else "#dcdcaa")
            if pal.startswith("#") or "#" in l and l.index("#") <= l.find(pal) and pal:
                c = "#6a9955"
            if pal.startswith("'") or pal.startswith("\""):
                c = "#ce9178"
            d.text((x, y), pal, font=ft, fill=c)
            x += d.textlength(pal + " ", font=ft)
    d.rectangle((0, H - 30, W, H), fill="#007acc")
    d.text((12, H - 15), "main   Python 3.12   Ln 5, Col 31", font=fonte(UI, 18), fill="white", anchor="lm")
    salvar(im, "ide")


@tex
def terminal_0419():
    W, H = 1920, 1080
    im = Image.new("RGB", (W, H), "#050805")
    d = ImageDraw.Draw(im)
    rnd = random.Random(419)
    ft = fonte(MONO, 30)
    for i in range(30):
        y = 14 + i * 33
        n = rnd.randint(20, 110)
        txt = "".join(rnd.choice("abcdefghijklmnopqrstuvwxyz0123456789./_-=[]:     ") for _ in range(n))
        d.text((18, y), txt, font=ft, fill=rnd.choice(["#39ff6a", "#2ad65a", "#8dffa8", "#1fa846"]))
    im = im.filter(ImageFilter.GaussianBlur(5))
    barra_tarefas(im, "04:19", "27/11/2026", alt=64)
    d = ImageDraw.Draw(im)
    salvar(im, "terminal_0419")


@tex
def codigo_verde():
    W, H = 1920, 1080
    im = Image.new("RGB", (W, H), "#000400")
    d = ImageDraw.Draw(im)
    rnd = random.Random(7)
    ft = fonte(MONO, 26)
    for col in range(64):
        x = col * 30
        y0 = rnd.randint(-800, 600)
        for k in range(rnd.randint(8, 40)):
            y = y0 + k * 30
            if 0 <= y < H:
                c = (40, 255, 90) if k == 0 else (20, rnd.randint(120, 230), 50)
                d.text((x, y), rnd.choice("01アイウエオカキ7ZX#$%"), font=ft, fill=c)
    salvar(im, "codigo_verde")


def caneca(nome, linhas, ft_nome, tam, cor_txt="#141414", fundo="#f6f4ef"):
    W, H = 2048, 900
    im = Image.new("RGB", (W, H), fundo)
    d = ImageDraw.Draw(im)
    ft = fonte(ft_nome, tam)
    alt = len(linhas) * tam * 1.15
    for i, l in enumerate(linhas):
        d.text((W * 0.5, H * 0.5 - alt / 2 + (i + 0.5) * tam * 1.15), l, font=ft, fill=cor_txt, anchor="mm")
    salvar(im, nome)


@tex
def caneca_cafe():
    caneca("caneca_cafe", ["Café > Sono"], "segoeuib.ttf", 92)


@tex
def caneca_rh():
    caneca("caneca_rh", ["Recursos Humanos,", "mas nem tanto"], "georgiaz.ttf", 84, cor_txt="#8a2d3b")


@tex
def polvo():
    """Adesivo de polvo roxo com borda branca de recorte; tentáculos compridos para os lados e para baixo."""
    S = 1024
    base = Image.new("L", (S, S), 0)
    db = ImageDraw.Draw(base)
    cab = (300, 120, 700, 520)
    db.ellipse(cab, fill=255)
    tent = []
    for i, (ang0, curv) in enumerate([(-170, 30), (-140, 25), (-110, -20), (-80, 25), (-50, -25), (-20, 30), (10, -25), (175, -30)]):
        pts = []
        x, y = 500 + 170 * math.cos(math.radians(ang0 + 90 * 0)), 400
        a = math.radians(ang0 + 260) if False else None
        # cada tentáculo sai da base da cabeça e ondula para fora
        sx = 340 + i * 46
        sy = 430
        ang = math.radians(195 + i * 21.5)
        L = 520 if i in (0, 7) else 420
        for k in range(40):
            t = k / 39
            ang2 = ang + math.radians(curv) * math.sin(t * 3.0)
            sx += math.cos(ang2) * L / 40
            sy -= math.sin(ang2) * L / 40
            pts.append((sx, sy, 46 * (1 - t) + 10))
        tent.append(pts)
    for pts in tent:
        for x, y, r in pts:
            db.ellipse((x - r, y - r, x + r, y + r), fill=255)
    borda = base.filter(ImageFilter.MaxFilter(31))
    im = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    branco = Image.new("RGBA", (S, S), (250, 250, 250, 255))
    im.paste(branco, (0, 0), borda)
    roxo = Image.new("RGBA", (S, S), (126, 58, 196, 255))
    im.paste(roxo, (0, 0), base)
    d = ImageDraw.Draw(im)
    for pts in tent:
        for j, (x, y, r) in enumerate(pts[4::5]):
            rr = r * 0.35
            d.ellipse((x - rr, y - rr, x + rr, y + rr), fill=(190, 140, 240, 255))
    d.ellipse((330, 150, 520, 300), fill=(160, 98, 222, 255))
    for ex in (420, 580):
        d.ellipse((ex - 52, 300, ex + 52, 404), fill="white")
        d.ellipse((ex - 24, 334, ex + 24, 388), fill=(25, 15, 40, 255))
        d.ellipse((ex - 12, 340, ex + 2, 354), fill="white")
    d.arc((450, 380, 550, 450), 20, 160, fill=(40, 20, 60, 255), width=8)
    salvar(im, "polvo")


@tex
def zecel_placa():
    W, H = 3000, 520
    im = Image.new("RGB", (W, H), "#f5c518")
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, W, 26), fill="#0d3b8c"); d.rectangle((0, H - 26, W, H), fill="#0d3b8c")
    ft = fonte("arialbd.ttf", 205)
    d.text((110, H / 2 + 6), "Zé Celulares Assistência", font=ft, fill="#0d3b8c", anchor="lm")
    # ícone de celular à direita
    x = W - 300
    d.rounded_rectangle((x, 90, x + 190, 430), 30, fill="#0d3b8c")
    d.rounded_rectangle((x + 18, 130, x + 172, 380), 10, fill="#f5c518")
    d.ellipse((x + 82, 392, x + 108, 418), fill="#f5c518")
    salvar(ruido(im, 5), "zecel_placa")


@tex
def doces_jess():
    W, H = 900, 420
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((10, 10, W - 10, H - 10), 60, fill=(214, 182, 140, 255))
    d.rounded_rectangle((30, 30, W - 30, H - 30), 46, outline=(150, 110, 75, 255), width=4)
    d.text((W / 2, H / 2 - 30), "Doces da Jess", font=fonte(MAOB, 104), fill=(110, 40, 60, 255), anchor="mm")
    d.text((W / 2, H / 2 + 80), "♥ feito à mão ♥", font=fonte(MAO, 46), fill=(110, 40, 60, 255), anchor="mm")
    salvar(ruido(im, 8), "doces_jess")


@tex
def lousa_bf():
    W, H = 1000, 760
    im = Image.new("RGB", (W, H), "#1f2622")
    rnd = random.Random(3)
    d = ImageDraw.Draw(im)
    for _ in range(140):
        x, y = rnd.randrange(W), rnd.randrange(H)
        d.line((x, y, x + rnd.randint(-160, 160), y + rnd.randint(-30, 30)), fill=(48, 58, 52), width=rnd.randint(8, 30))
    im = im.filter(ImageFilter.GaussianBlur(10))
    d = ImageDraw.Draw(im)
    d.text((W / 2, 200), "BLACK", font=fonte(GIZ, 190), fill="#f4f1e8", anchor="mm")
    d.text((W / 2, 370), "FRIDAY", font=fonte(GIZ, 190), fill="#f4f1e8", anchor="mm")
    d.text((W / 2, 570), "3 por 10", font=fonte(GIZ, 200), fill="#ffd2dc", anchor="mm")
    d.line((180, 680, 820, 670), fill="#ffd2dc", width=8)
    # giz falhado
    px = im.load()
    for _ in range(W * H // 5):
        x, y = rnd.randrange(W), rnd.randrange(H)
        p = px[x, y]
        if p[0] > 150:
            k = rnd.randint(30, 110)
            px[x, y] = tuple(max(0, c - k) for c in p)
    salvar(im, "lousa_bf")


@tex
def calendario():
    W, H = 1800, 1000
    im = Image.new("RGB", (W, H), "#fbfaf6")
    d = ImageDraw.Draw(im)
    rnd = random.Random(24)

    def mes(x0, nome, dia1, ndias, riscar_ate=0, coqueiro=False):
        d.text((x0 + 410, 70), nome, font=fonte(UIB, 64), fill="#c0392b" if riscar_ate else "#2c3e50", anchor="mm")
        for i, s in enumerate("DSTQQSS"):
            d.text((x0 + 60 + i * 118, 160), s, font=fonte(UIB, 38), fill="#7f8c8d", anchor="mm")
        for dia in range(1, ndias + 1):
            pos = dia1 + dia - 1
            cx, cy = x0 + 60 + (pos % 7) * 118, 240 + (pos // 7) * 130
            d.text((cx, cy), str(dia), font=fonte(UI, 50), fill="#c0392b" if pos % 7 == 0 else "#222", anchor="mm")
            if dia <= riscar_ate:
                j = lambda: rnd.randint(-6, 6)
                d.line((cx - 40 + j(), cy - 40 + j(), cx + 40 + j(), cy + 40 + j()), fill="#e01b1b", width=9)
                d.line((cx + 40 + j(), cy - 40 + j(), cx - 40 + j(), cy + 40 + j()), fill="#e01b1b", width=9)
        if coqueiro:
            # coqueiro à caneta azul por cima da última semana de dezembro
            azul = "#1d4fb8"
            bx, by = x0 + 640, 960
            tronco = [(bx + 40 * math.sin(t / 10 * 1.3), by - t * 22) for t in range(11)]
            d.line(tronco, fill=azul, width=10, joint="curve")
            tx, ty = tronco[-1]
            for a in (200, 160, 120, 60, 20, -20):
                r = math.radians(a)
                pts = [(tx + math.cos(r) * k * 26, ty - math.sin(r) * k * 26 + (k * k) * 3.2) for k in range(7)]
                d.line(pts, fill=azul, width=8, joint="curve")
            for k in range(3):
                d.ellipse((tx - 22 + k * 15, ty + 2, tx - 4 + k * 15, ty + 20), outline=azul, width=5)
            d.arc((bx - 140, by - 30, bx + 160, by + 60), 200, 340, fill=azul, width=6)
            d.text((x0 + 230, 900), "FÉRIAS!", font=fonte(MAOB, 70), fill=azul, anchor="mm")
    mes(20, "NOVEMBRO 2026", 0, 30, riscar_ate=24)
    d.line((W / 2, 40, W / 2, H - 40), fill="#d5d2c8", width=4)
    mes(920, "DEZEMBRO 2026", 2, 31, coqueiro=True)
    salvar(ruido(im, 4), "calendario")


@tex
def notif_hacker():
    W, H = 1080, 2340
    im = Image.new("RGB", (W, H))
    # papel de parede: degradê
    for y in range(H):
        t = y / H
        ImageDraw.Draw(im).line((0, y, W, y), fill=(int(60 + 80 * t), int(40 + 30 * t), int(90 - 30 * t)))
    d = ImageDraw.Draw(im)
    d.text((W / 2, 300), "21:10", font=fonte(UIL, 220), fill="white", anchor="mm")
    d.text((W / 2, 440), "sexta-feira, 27 de novembro", font=fonte(UI, 44), fill="white", anchor="mm")
    notifs = [("Piu", "#1d9bf0", "@fernando_hype mencionou você", "a moça do RH é a HACKER? 🤔"),
              ("ZapZap", "#25d366", "Tia Lúcia", "Débora vc é hacker?? apareceu no jornal"),
              ("Fotogrã", "#d62976", "comentou na sua foto", "hacker disfarçada de RH kkkk"),
              ("Piu", "#1d9bf0", "@megalar_odeio", "achamos a hacker da MegaLar"),
              ("ZapZap", "#25d366", "Grupo Família Nunes", "Primo Juca: hacker na família agora"),
              ("Rostolivro", "#1877f2", "Sônia marcou você", "é verdade que você é hacker?"),
              ("Piu", "#1d9bf0", "+38 menções", "hacker, hacker, hacker...")]
    y = 620
    for app, cor, tit, txt in notifs:
        d.rounded_rectangle((40, y, W - 40, y + 210), 44, fill=(245, 245, 250))
        d.rounded_rectangle((76, y + 34, 140, y + 98), 16, fill=cor)
        d.text((164, y + 66), app.upper(), font=fonte(UIB, 32), fill="#555", anchor="lm")
        d.text((W - 80, y + 66), "agora", font=fonte(UI, 30), fill="#777", anchor="rm")
        d.text((76, y + 120), tit, font=fonte(UIB, 40), fill="#111")
        d.text((76, y + 166), txt, font=fonte(UI, 38), fill="#222", embedded_color=True)
        y += 236
    salvar(im, "notif_hacker")


@tex
def slide_vpn():
    W, H = 1920, 1080
    im = Image.new("RGB", (W, H), "#0d1b2e")
    d = ImageDraw.Draw(im)
    for y in range(H):
        d.line((0, y, W, y), fill=(13, 27 + y // 60, 46 + y // 30))
    # cadeado aberto
    cx, cy = 520, 560
    d.rounded_rectangle((cx - 200, cy - 60, cx + 200, cy + 260), 40, fill="#f2b632")
    d.arc((cx - 150, cy - 330, cx + 150, cy - 30), 180, 360, fill="#d9dde3", width=60)
    d.line((cx + 120, cy - 180, cx + 120, cy - 120), fill="#0d1b2e", width=0)
    d.rectangle((cx - 180, cy - 182, cx - 120, cy - 90), fill="#d9dde3")
    d.ellipse((cx - 40, cy + 40, cx + 40, cy + 120), fill="#7a5a10")
    d.rectangle((cx - 16, cy + 100, cx + 16, cy + 190), fill="#7a5a10")
    d.text((1300, 470), "VPN legada", font=fonte(UIB, 150), fill="white", anchor="mm")
    d.text((1300, 640), "= risco invisível", font=fonte(UIB, 120), fill="#ffcf4a", anchor="mm")
    d.text((W - 60, H - 50), "Escudo Prado Consultoria", font=fonte(UI, 34), fill="#8fb2d9", anchor="rm")
    salvar(im, "slide_vpn")


def escudo(d, cx, cy, s, cor="#1f5fbf", borda="#e8eef7"):
    pts = [(cx - s, cy - s * 1.1), (cx + s, cy - s * 1.1), (cx + s, cy), (cx, cy + s * 1.3), (cx - s, cy)]
    d.polygon(pts, fill=borda)
    k = 0.8
    d.polygon([(cx - s * k, cy - s * 1.1 * k), (cx + s * k, cy - s * 1.1 * k), (cx + s * k, cy - s * 0.02), (cx, cy + s * 1.3 * k), (cx - s * k, cy - s * 0.02)], fill=cor)
    d.text((cx, cy - s * 0.15), "EP", font=fonte(UIB, int(s * 0.9)), fill=borda, anchor="mm")


@tex
def telao_cultura():
    W, H = 2400, 1080
    im = Image.new("RGB", (W, H), "#0b1424")
    d = ImageDraw.Draw(im)
    for y in range(H):
        d.line((0, y, W, y), fill=(11 + y // 80, 20 + y // 50, 36 + y // 25))
    d.text((W / 2, 440), "Segurança é cultura,", font=fonte(UIB, 170), fill="white", anchor="mm")
    d.text((W / 2, 640), "não ferramenta.", font=fonte(UIB, 170), fill="#5fb0ff", anchor="mm")
    escudo(d, W - 230, 900, 70)
    d.text((W - 330, 900), "Escudo Prado", font=fonte(UIB, 60), fill="white", anchor="rm")
    d.text((W - 330, 960), "Consultoria", font=fonte(UI, 40), fill="#9fbfe6", anchor="rm")
    salvar(im, "telao_cultura")


@tex
def slide_cyber():
    W, H = 1920, 1080
    im = Image.new("RGB", (W, H), "#121212")
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 40, H), fill="#e2571e")
    d.text((W / 2, 440), "Cyber Monday:", font=fonte(UIB, 170), fill="white", anchor="mm")
    d.text((W / 2, 640), "você está pronto?", font=fonte(UIB, 140), fill="#ff9a5a", anchor="mm")
    d.text((W / 2, 900), "Otávio Prado Reis  |  CISO", font=fonte(UI, 50), fill="#bbbbbb", anchor="mm")
    salvar(im, "slide_cyber")


@tex
def cracha_palestrante():
    W, H = 700, 1000
    im = Image.new("RGB", (W, H), "white")
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, W, 200), fill="#1b2b4a")
    d.text((W / 2, 100), "VAREJO SEGURO 2026", font=fonte(UIB, 52), fill="white", anchor="mm")
    d.rectangle((0, 260, W, 420), fill="#e2571e")
    d.text((W / 2, 340), "PALESTRANTE", font=fonte(UIB, 96), fill="white", anchor="mm")
    d.text((W / 2, 560), "Otávio", font=fonte(UIB, 90), fill="#111", anchor="mm")
    d.text((W / 2, 660), "Prado Reis", font=fonte(UI, 70), fill="#111", anchor="mm")
    d.text((W / 2, 780), "MegaLar", font=fonte(UI, 54), fill="#666", anchor="mm")
    d.ellipse((W / 2 - 18, 900, W / 2 + 18, 936), fill="#ccc")
    salvar(im, "cracha_palestrante")


@tex
def moto_painel():
    W, H = 1000, 640
    im = Image.new("RGB", (W, H), "#05070a")
    d = ImageDraw.Draw(im)
    # arco de rotação
    for i in range(60):
        a0 = 200 - i * 3.6
        cor = "#2a2f38" if i > 2 else "#ff4d2e"
        if i > 48:
            cor = "#5a1a1a"
        r = math.radians(a0)
        x1, y1 = 500 + 420 * math.cos(r), 520 - 420 * math.sin(r)
        x2, y2 = 500 + 360 * math.cos(r), 520 - 360 * math.sin(r)
        d.line((x1, y1, x2, y2), fill=cor, width=14)
    for k, n in enumerate(["0", "2", "4", "6", "8", "10", "12"]):
        r = math.radians(200 - k * 36)
        d.text((500 + 320 * math.cos(r), 520 - 320 * math.sin(r)), n, font=fonte(UIB, 34), fill="#9aa4b2", anchor="mm")
    d.text((500, 400), "0", font=fonte("bahnschrift.ttf", 260), fill="white", anchor="mm")
    d.text((500, 535), "km/h", font=fonte(UI, 44), fill="#9aa4b2", anchor="mm")
    d.text((120, 590), "N", font=fonte(UIB, 70), fill="#3ccf6a", anchor="mm")
    d.text((W - 40, 40), "19:01", font=fonte(UIB, 52), fill="white", anchor="rt")
    d.text((40, 40), "ODO 000012 km", font=fonte(UI, 36), fill="#9aa4b2", anchor="lt")
    for i in range(6):
        d.rectangle((W - 260 + i * 36, 590, W - 232 + i * 36, 620), fill="#3ccf6a")
    salvar(im, "moto_painel")


@tex
def relogio_corrida():
    S = 800
    im = Image.new("RGB", (S, S), "#050505")
    d = ImageDraw.Draw(im)
    d.ellipse((20, 20, S - 20, S - 20), outline="#ff6a00", width=22)
    d.text((S / 2, 175), "CORRIDA", font=fonte(UIB, 56), fill="#ff6a00", anchor="mm")
    d.text((S / 2, 370), "10,02", font=fonte("bahnschrift.ttf", 230), fill="white", anchor="mm")
    d.text((S / 2, 500), "km", font=fonte(UIB, 70), fill="#cfcfcf", anchor="mm")
    d.text((S / 2, 610), "52:41   5'15\"/km", font=fonte(UI, 58), fill="#cfcfcf", anchor="mm")
    salvar(im, "relogio_corrida")


@tex
def entrega():
    W, H = 1000, 560
    im = Image.new("RGB", (W, H), "#d7261e")
    d = ImageDraw.Draw(im)
    d.rectangle((24, 24, W - 24, H - 24), outline="white", width=10)
    d.text((W / 2, H / 2 - 30), "ENTREGA", font=fonte("arialbd.ttf", 200), fill="white", anchor="mm")
    d.text((W / 2, H / 2 + 140), "Parabéns pela conquista!", font=fonte(UI, 50), fill="white", anchor="mm")
    salvar(im, "entrega")


@tex
def escudo_adesivo():
    W, H = 900, 300
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, W, H), 50, fill=(245, 247, 250, 255))
    escudo(d, 150, 150, 80)
    d.text((280, 120), "Escudo Prado", font=fonte(UIB, 92), fill="#1f3f7a", anchor="lm")
    d.text((282, 210), "Consultoria em Segurança", font=fonte(UI, 44), fill="#567", anchor="lm")
    salvar(im, "escudo_adesivo")


@tex
def caixa_ventilador():
    W, H = 1200, 1200
    im = Image.new("RGB", (W, H), "#f3f3f0")
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, W, 170), fill="#0b6fb8")
    d.text((40, 85), "BrisaMax", font=fonte("arialbi.ttf", 110), fill="white", anchor="lm")
    d.text((W - 40, 85), "40 cm", font=fonte(UIB, 90), fill="white", anchor="rm")
    cx, cy, r = 600, 680, 360
    d.ellipse((cx - r, cy - r, cx + r, cy + r), outline="#555", width=16)
    for k in range(18):
        a = math.radians(k * 20)
        d.line((cx + 60 * math.cos(a), cy + 60 * math.sin(a), cx + r * math.cos(a), cy + r * math.sin(a)), fill="#999", width=5)
    for k in range(6):
        a = math.radians(k * 60)
        pts = [(cx, cy)]
        for t in range(12):
            b = a + math.radians(t * 4)
            pts.append((cx + (80 + t * 22) * math.cos(b), cy + (80 + t * 22) * math.sin(b)))
        d.polygon(pts, fill="#2f9ad6")
    d.ellipse((cx - 70, cy - 70, cx + 70, cy + 70), fill="#333")
    d.text((40, 1130), "Ventilador de mesa  6 pás  3 velocidades", font=fonte(UI, 50), fill="#222", anchor="lm")
    salvar(im, "caixa_ventilador")


@tex
def servidor_frente():
    W, H = 1600, 3200
    im = Image.new("RGB", (W, H), "#14161a")
    d = ImageDraw.Draw(im)
    rnd = random.Random(42)
    y = 40
    while y < H - 100:
        u = rnd.choice([1, 1, 2, 2, 4])
        h = u * 70
        d.rounded_rectangle((60, y, W - 60, y + h - 6), 6, fill=rnd.choice(["#1e2127", "#23262d", "#2a2d33"]))
        for k in range(rnd.randint(6, 18)):
            x = 120 + k * 70
            if x > W - 300:
                break
            d.rectangle((x, y + 14, x + 50, y + h - 20), fill="#0d0e10")
            d.ellipse((x + 18, y + h - 34, x + 30, y + h - 22), fill=rnd.choice(["#2bff6a", "#2bff6a", "#ffb000", "#38a0ff"]))
        # etiqueta ilegível
        d.rectangle((W - 260, y + 16, W - 90, y + 46), fill="#e9e4d4")
        for k in range(10):
            d.line((W - 250 + k * 15, y + 31, W - 242 + k * 15, y + 31), fill="#555", width=3)
        y += h + 4
    salvar(im, "servidor_frente")


@tex
def redacao_tela1():
    W, H = 1920, 1080
    im = Image.new("RGB", (W, H), "#ffffff")
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, W, 90), fill="#a81d1d")
    d.text((40, 45), "PORTAL TECNOLOGIA", font=fonte(UIB, 44), fill="white", anchor="lm")
    d.text((80, 170), "Grupo Maré Baixa ameaça derrubar varejista", font=fonte(UIB, 64), fill="#111")
    d.text((80, 250), "na Cyber Monday; streamer nega envolvimento", font=fonte(UIB, 64), fill="#111")
    for i in range(14):
        d.rectangle((80, 380 + i * 44, 80 + random.Random(i).randint(900, 1700), 400 + i * 44), fill="#c8c8c8")
    d.rectangle((W - 420, 380, W - 80, 700), fill="#e9edf2")
    salvar(im, "redacao_tela1")


@tex
def redacao_tela2():
    W, H = 1920, 1080
    im = Image.new("RGB", (W, H), "#15202b")
    d = ImageDraw.Draw(im)
    for i in range(6):
        y = 30 + i * 170
        d.ellipse((60, y, 140, y + 80), fill=["#3a6", "#c53", "#36c", "#aa3", "#a3a", "#3aa"][i])
        d.rectangle((170, y + 10, 170 + 300, y + 34), fill="#8899a6")
        d.rectangle((170, y + 54, 170 + random.Random(i).randint(800, 1500), y + 74), fill="#d9e1e8")
        d.rectangle((170, y + 90, 170 + random.Random(i + 9).randint(500, 1200), y + 110), fill="#d9e1e8")
    salvar(im, "redacao_tela2")


@tex
def bloco_quem():
    W, H = 1200, 1600
    im = Image.new("RGB", (W, H), "#fdf6c8")
    d = ImageDraw.Draw(im)
    for y in range(160, H, 64):
        d.line((0, y, W, y), fill="#b9cbe6", width=3)
    d.line((120, 0, 120, H), fill="#e7a0a0", width=4)
    azul = "#1b3d9c"
    ft = fonte(MAO, 54)
    d.text((170, 190), "Kraken = ?", font=ft, fill=azul)
    d.text((170, 380), "Kraken_CE (streamer)", font=ft, fill=azul)
    d.text((170, 830), "kr4k3n_br (2019?)", font=ft, fill=azul)
    d.text((170, 1210), "MegaLar / vpn", font=ft, fill=azul)
    # setas para o centro
    d.line((520, 480, 600, 640), fill=azul, width=8); d.polygon([(600, 640), (570, 610), (612, 600)], fill=azul)
    d.line((520, 820, 600, 760), fill=azul, width=8); d.polygon([(600, 760), (565, 770), (590, 735)], fill=azul)
    d.line((500, 1190, 640, 800), fill=azul, width=8); d.polygon([(640, 800), (615, 830), (650, 838)], fill=azul)
    d.text((780, 700), "QUEM?", font=fonte(MAOB, 120), fill="#c01818", anchor="mm")
    d.ellipse((560, 590, 1000, 810), outline="#c01818", width=10)
    d.ellipse((550, 600, 1010, 800), outline="#c01818", width=6)
    salvar(ruido(im, 5), "bloco_quem")


@tex
def chico_tela():
    W, H = 1920, 1080
    im = Image.new("RGB", (W, H), "#0f0d16")
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, W, H), fill="#1a1528")
    d.text((W / 2, 300), "KRAKEN_CE", font=fonte("impact.ttf", 220), fill="#9b5cff", anchor="mm")
    d.text((W / 2, 480), "LIVE HOJE 21H", font=fonte("impact.ttf", 120), fill="#5cff9b", anchor="mm")
    d.text((W / 2, 620), "terror até cair", font=fonte(UIB, 70), fill="white", anchor="mm")
    salvar(im, "chico_tela")


@tex
def tt_historico():
    W, H = 1080, 2340
    im = Image.new("RGB", (W, H), "#101012")
    d = ImageDraw.Draw(im)
    d.text((W / 2, 150), "Lives anteriores", font=fonte(UIB, 64), fill="white", anchor="mm")
    lives = [("26/11", "21:00 às 01:30", "MARATONA DE TERROR ATÉ CAIR", "4,2 mil"),
             ("19/11", "21:00 às 23:40", "Hospital abandonado parte 3", "2,9 mil"),
             ("12/11", "22:00 às 00:50", "Jogando com o chat", "2,1 mil"),
             ("05/11", "21:00 às 00:10", "Navio pirata de novo", "1,8 mil")]
    y = 260
    for i, (data, hora, tit, esp) in enumerate(lives):
        h = 380 if i == 0 else 300
        d.rounded_rectangle((40, y, W - 40, y + h - 30), 30, fill="#2a1f3d" if i == 0 else "#1e1e22", outline="#ff2d55" if i == 0 else None, width=8)
        d.rounded_rectangle((70, y + 30, 380, y + h - 60), 20, fill="#3b2b5a")
        d.text((225, y + (h - 30) / 2), "▶", font=fonte(EMOJI, 90), fill="white", anchor="mm")
        d.text((410, y + 50), data + "/2026", font=fonte(UIB, 70 if i == 0 else 54), fill="white")
        d.text((410, y + (140 if i == 0 else 120)), hora, font=fonte(UI, 52 if i == 0 else 42), fill="#ff8fab" if i == 0 else "#bbb")
        d.text((410, y + (215 if i == 0 else 180)), esp + " espectadores", font=fonte(UI, 44 if i == 0 else 36), fill="#ddd")
        y += h
    salvar(im, "tt_historico")


@tex
def croche():
    S = 1024
    im = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    passo = 128
    for gy in range(0, S, passo):
        for gx in range(0, S, passo):
            cx, cy = gx + passo / 2, gy + passo / 2
            for r in (54, 40, 24):
                d.ellipse((cx - r, cy - r, cx + r, cy + r), outline=(250, 248, 240, 255), width=7)
            for k in range(12):
                a = math.radians(k * 30)
                d.line((cx + 24 * math.cos(a), cy + 24 * math.sin(a), cx + 64 * math.cos(a), cy + 64 * math.sin(a)), fill=(250, 248, 240, 255), width=6)
            d.line((gx, gy, gx + passo, gy), fill=(250, 248, 240, 255), width=6)
            d.line((gx, gy, gx, gy + passo), fill=(250, 248, 240, 255), width=6)
    salvar(im, "croche")


@tex
def quadro_aula():
    W, H = 2000, 900
    im = Image.new("RGB", (W, H), "#263d33")
    d = ImageDraw.Draw(im)
    d.text((80, 120), "Frações equivalentes", font=fonte(GIZ, 110), fill="#f1efe6")
    d.text((120, 330), "1/2 = 2/4 = 4/8", font=fonte(GIZ, 120), fill="#f1efe6")
    d.text((120, 540), "3/4 = 6/8", font=fonte(GIZ, 120), fill="#ffe08a")
    d.text((1300, 760), "Bom dia, 5º ano!", font=fonte(GIZ, 80), fill="#ffd0e0")
    salvar(im.filter(ImageFilter.GaussianBlur(1)), "quadro_aula")


@tex
def painel_vazio():
    salvar(Image.new("RGB", (64, 64), "#050505"), "painel_vazio")


@tex
def discordia_zoom():
    """Discórdia com a interface ampliada (150%): barra de servidores e canais ocupam mais a tela."""
    if not os.path.exists(os.path.join(SAIDA, "discordia.png")):
        discordia()
    im = Image.open(os.path.join(SAIDA, "discordia.png")).crop((0, 0, 1280, 720)).resize((1920, 1080), Image.LANCZOS)
    salvar(im, "discordia_zoom")


@tex
def slide_onda():
    """Slide sem texto: onda enorme quebrando sobre um carrinho de compras."""
    W, H = 1920, 1080
    im = Image.new("RGB", (W, H))
    d = ImageDraw.Draw(im)
    for y in range(H):
        t = y / H
        d.line((0, y, W, y), fill=(int(14 + 30 * t), int(30 + 50 * t), int(64 + 70 * t)))
    d.rectangle((0, 930, W, H), fill="#c9b48a")
    # onda: corpo subindo da esquerda, crista no alto e lábio caindo para a direita
    corpo = [(0, 980), (0, 640), (300, 560), (600, 420), (850, 280), (1050, 190), (1200, 170), (1340, 205), (1460, 290), (1530, 410), (1540, 520),
             (1470, 470), (1390, 400), (1300, 380), (1230, 430), (1200, 560), (1240, 720), (1360, 860), (1600, 930), (1920, 960), (1920, 1080), (0, 1080)]
    d.polygon(corpo, fill="#1f8fd6")
    tubo = [(1300, 380), (1390, 400), (1470, 470), (1540, 520), (1500, 640), (1420, 760), (1360, 860), (1240, 720), (1200, 560), (1230, 430)]
    d.polygon(tubo, fill="#0f4f80")
    d.polygon([(0, 980), (0, 760), (500, 700), (1000, 760), (1360, 860), (1600, 930), (1920, 960), (1920, 1000), (0, 1000)], fill="#16679f")
    rnd = random.Random(8)
    borda = [(850, 280), (1050, 190), (1200, 170), (1340, 205), (1460, 290), (1530, 410), (1540, 520)]
    for (x0, y0), (x1, y1) in zip(borda, borda[1:]):
        for k in range(26):
            t = k / 26
            x = x0 + (x1 - x0) * t + rnd.uniform(-10, 10)
            y = y0 + (y1 - y0) * t + rnd.uniform(-14, 6)
            r = rnd.uniform(6, 18)
            d.ellipse((x - r, y - r, x + r, y + r), fill=rnd.choice(["#ffffff", "#e6f4ff", "#cfe9fb"]))
    for _ in range(140):
        x = rnd.uniform(1480, 1600)
        y = rnd.uniform(520, 840)
        r = rnd.uniform(4, 14)
        d.ellipse((x - r, y - r, x + r, y + r), fill=rnd.choice(["#ffffff", "#dff1ff"]))
    # carrinho de compras sob o lábio da onda, inclinado como se fosse arrastado
    car = Image.new("RGBA", (420, 360), (0, 0, 0, 0))
    dc = ImageDraw.Draw(car)
    c = (238, 242, 248, 255)
    dc.line((20, 40, 70, 40), fill=c, width=16)
    dc.line((70, 40, 120, 230), fill=c, width=14)
    dc.polygon([(80, 90), (380, 90), (340, 230), (115, 230)], outline=c, width=12)
    for k in range(1, 5):
        x = 80 + k * 60
        dc.line((x, 90, x - 6 * k + 10, 230), fill=c, width=6)
    dc.line((95, 160, 360, 160), fill=c, width=6)
    dc.line((120, 260, 330, 260), fill=c, width=10)
    for x in (150, 300):
        dc.ellipse((x - 26, 280, x + 26, 332), fill=c)
    car = car.rotate(-14, expand=True, resample=Image.BICUBIC)
    im.paste(car, (1430, 610), car)
    for _ in range(90):
        x = rnd.uniform(1560, 1980)
        y = rnd.uniform(880, 960)
        r = rnd.uniform(5, 16)
        d.ellipse((x - r, y - r, x + r, y + r), fill="#f2faff")
    salvar(im.filter(ImageFilter.GaussianBlur(1.0)), "slide_onda")


@tex
def logo_megalar():
    W, H = 800, 300
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.polygon([(40, 150), (130, 70), (220, 150)], fill="white")
    d.rectangle((70, 150, 190, 240), fill="white")
    d.rectangle((115, 185, 145, 240), fill=(255, 106, 19, 255))
    d.text((250, 160), "MegaLar", font=fonte("arialbd.ttf", 130), fill="white", anchor="lm")
    salvar(im, "logo_megalar")


if __name__ == "__main__":
    for nome, f in TEX.items():
        if not SO or nome in SO:
            f()
