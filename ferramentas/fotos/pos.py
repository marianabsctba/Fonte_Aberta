# Pós-processamento das fotos no Windows: cara de câmera de celular (ruído, vinheta, nitidez, compressão),
# composições de live/vídeo (telas do jogo + overlay + webcam) e conversão para WebP em public/fotos.
# Uso: py -3.12 pos.py <pasta_png> [ids...]     (sem ids, processa tudo que houver)
import io, math, os, random, sys
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

PNG = sys.argv[1] if len(sys.argv) > 1 else "saida"
SO = sys.argv[2:]
RAIZ = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
DEST = os.environ.get("FA_DEST", os.path.join(RAIZ, "public", "fotos"))
os.makedirs(DEST, exist_ok=True)
F = "C:/Windows/Fonts/"


def fonte(nome, tam):
    return ImageFont.truetype(F + nome, tam)


def alvo(w, h):
    """Tamanho final pelo formato: quadrada 1080, retrato 1080 de largura, paisagem 1280 de largura."""
    if w > h:
        return 1280, round(1280 * h / w)
    return 1080, round(1080 * h / w)


def abrir(nome):
    im = Image.open(os.path.join(PNG, nome + ".png")).convert("RGB")
    if nome.startswith(("cam_", "jogo_")):
        return im
    tw, th = alvo(*im.size)
    if im.size != (tw, th):
        im = im.resize((tw, th), Image.LANCZOS)
    return im


# ------------------------------------------------------------------ cara de celular

def celular(im, ruido=4.0, vinheta=0.18, nitidez=0.6, jpeg=86, seed=0, sat=1.0, quente=0.0, contraste=1.0):
    w, h = im.size
    rnd = random.Random(seed)
    if sat != 1.0:
        im = ImageEnhance.Color(im).enhance(sat)
    if contraste != 1.0:
        im = ImageEnhance.Contrast(im).enhance(contraste)
    if quente:
        r, g, b = im.split()
        r = r.point(lambda v: min(255, int(v * (1 + quente))))
        b = b.point(lambda v: int(v * (1 - quente)))
        im = Image.merge("RGB", (r, g, b))
    if vinheta:
        m = Image.new("L", (w // 4, h // 4))
        px = m.load()
        cx, cy = m.size[0] / 2, m.size[1] / 2
        rmax = math.hypot(cx, cy)
        for y in range(m.size[1]):
            for x in range(m.size[0]):
                d = math.hypot(x - cx, y - cy) / rmax
                px[x, y] = int(255 * (1 - vinheta * max(0, d - 0.35) ** 1.6 / 0.65 ** 1.6))
        m = m.resize((w, h), Image.BILINEAR)
        im = Image.composite(im, Image.new("RGB", (w, h), "black"), m)
    if ruido:
        # ruído de sensor: luminância com grão fino, mais visível nas sombras
        n = Image.effect_noise((w, h), ruido * 8).convert("L")
        n = n.point(lambda v: v)
        lum = im.convert("L").point(lambda v: int(255 - v * 0.8))
        grao = Image.merge("RGB", (n, n, n))
        mistura = Image.blend(im, grao, 0.0)
        im2 = Image.composite(Image.blend(im, grao, ruido / 100.0), im, lum)
        im = im2
    if nitidez:
        im = im.filter(ImageFilter.UnsharpMask(radius=1.2, percent=int(80 * nitidez), threshold=2))
    if jpeg:
        b = io.BytesIO(); im.save(b, "JPEG", quality=jpeg); b.seek(0)
        im = Image.open(b).convert("RGB")
    return im


def salvar_webp(im, mid):
    destino = os.path.join(DEST, mid + ".webp")
    q = 80
    while True:
        b = io.BytesIO(); im.save(b, "WEBP", quality=q, method=6)
        kb = b.tell() / 1024
        if kb > 200 and q > 40:
            q -= 6; continue
        if kb < 60 and q < 100:
            q += 5; continue
        break
    with open(destino, "wb") as f:
        f.write(b.getvalue())
    print(f"ok {mid}  {im.size[0]}x{im.size[1]}  q={q}  {kb:.0f} KB")


# ------------------------------------------------------------------ registro

POS = {}


def pos(*ids, **kw):
    def deco(f):
        for i in ids:
            POS[i] = (f, kw)
        return f
    return deco


def simples(mid, **kw):
    im = abrir(mid)
    return celular(im, seed=hash(mid) % 1000, **kw)


AJUSTES = {
    # id: parâmetros de celular()
    "IMG_20261030_224512.jpg": dict(ruido=7, vinheta=0.25),
    "IMG_20260603_010922.jpg": dict(ruido=8, vinheta=0.22),
    "story_20261127_042011.jpg": dict(ruido=6, vinheta=0.3, jpeg=82),
    "story_20261128_230655.jpg": dict(ruido=8, vinheta=0.35, jpeg=80),
    "IMG_20250918_152044.jpg": dict(ruido=3, vinheta=0.15),
    "IMG_20260814_151902.jpg": dict(ruido=3, vinheta=0.15, sat=1.05),
    "IMG_20260820_150201.jpg": dict(ruido=3, vinheta=0.12, sat=1.05),
    "VID_20261127_150040.mp4": dict(ruido=4, vinheta=0.15),
    "IMG_20261125_093340.jpg": dict(ruido=3, vinheta=0.15, quente=0.02),
    "IMG_20261128_155500.jpg": dict(ruido=4, vinheta=0.18, quente=0.07, sat=1.3, contraste=1.08),
    "IMG_20261103_180001.jpg": dict(ruido=4, vinheta=0.15),
    "IMG_20261124_195012.jpg": dict(ruido=7, vinheta=0.22, quente=0.02),
    "IMG_20261127_152011.jpg": dict(ruido=4, vinheta=0.15),
    "story_20261127_190150.jpg": dict(ruido=6, vinheta=0.2, quente=0.05, sat=1.05),
    "IMG_9011.jpg": dict(ruido=2, vinheta=0.1, sat=1.08),
    "IMG_20260910_193020.jpg": dict(ruido=6, vinheta=0.2),
    "IMG_20250921_071833.jpg": dict(ruido=5, vinheta=0.2, quente=0.03, jpeg=80),
}


def promo_ze():
    """Mesma foto do Zé, recortada à esquerda (corta o 'Zé Ce' da placa) e com selo de promoção: a versão do golpe."""
    im = abrir("IMG_20250918_152044.jpg")
    w, h = im.size
    x0 = int(w * float(os.environ.get("ZE_CORTE", "0.315")))
    cw = w - x0
    ch = int(cw * 1.25)
    y0 = max(0, h - ch)
    cr = im.crop((x0, y0, w, y0 + ch)).resize((1080, 1350), Image.LANCZOS)
    cr = celular(cr, ruido=3, vinheta=0.1, jpeg=70, sat=1.15)
    d = ImageDraw.Draw(cr)
    cx, cy, r = 860, 1080, 170
    pts = []
    for k in range(48):
        a = math.pi * 2 * k / 48
        rr = r if k % 2 == 0 else r * 0.86
        pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
    d.polygon(pts, fill="#e3121c")
    d.text((cx, cy - 50), "PROMO", font=fonte("arialbd.ttf", 58), fill="white", anchor="mm")
    d.text((cx, cy + 15), "R$ 1.899", font=fonte("arialbd.ttf", 56), fill="#ffe14a", anchor="mm")
    d.text((cx, cy + 75), "só hoje!", font=fonte("segoeuib.ttf", 40), fill="white", anchor="mm")
    cr = celular(cr, ruido=0, vinheta=0, nitidez=0, jpeg=62)
    return cr


# ------------------------------------------------------------------ lives e vídeos (composições)

def contorno(d, xy, txt, ft, fill="white", borda="black", w=6, anchor="mm"):
    d.text(xy, txt, font=ft, fill=fill, anchor=anchor, stroke_width=w, stroke_fill=borda)


def captura(jogo, cam, hora, data, espect, chat, titulo_live="MARATONA DE TERROR ATÉ CAIR"):
    """Tela inteira do PC durante a live: jogo, webcam no canto inferior direito, contador, chat e barra de tarefas com o relógio."""
    W, H, TB = 1920, 1080, 64
    tela = Image.new("RGB", (W, H), "black")
    j = abrir(jogo).resize((W, H - TB), Image.LANCZOS)
    tela.paste(j, (0, 0))
    d = ImageDraw.Draw(tela, "RGBA")
    c = abrir(cam)
    cw, ch = 520, 293
    c = c.resize((cw, int(c.height * cw / c.width)), Image.LANCZOS).crop((0, 0, cw, ch))
    x0, y0 = W - cw - 24, H - TB - ch - 24
    d.rounded_rectangle((x0 - 6, y0 - 6, x0 + cw + 6, y0 + ch + 6), 14, fill=(155, 92, 255, 255))
    tela.paste(c, (x0, y0))
    d.rectangle((x0, y0 + ch - 40, x0 + 210, y0 + ch), fill=(0, 0, 0, 170))
    d.text((x0 + 12, y0 + ch - 20), "KRAKEN_CE", font=fonte("impact.ttf", 28), fill="#9b5cff", anchor="lm")
    d.rounded_rectangle((W - 420, 24, W - 24, 92), 16, fill=(0, 0, 0, 180))
    d.rounded_rectangle((W - 408, 36, W - 300, 80), 10, fill="#ff2d55")
    d.text((W - 354, 58), "AO VIVO", font=fonte("segoeuib.ttf", 26), fill="white", anchor="mm")
    d.text((W - 40, 58), espect + " assistindo", font=fonte("segoeuib.ttf", 34), fill="white", anchor="rm")
    d.text((40, 40), titulo_live, font=fonte("impact.ttf", 40), fill="white", stroke_width=3, stroke_fill="black")
    y = 130
    cx0 = W - 560
    d.rounded_rectangle((cx0, 118, W - 24, 130 + 58 * len(chat) + 16), 14, fill=(0, 0, 0, 160))
    for nome, cor, msg in chat:
        d.text((cx0 + 18, y + 18), nome + ":", font=fonte("segoeuib.ttf", 26), fill=cor, anchor="lm")
        d.text((cx0 + 18 + d.textlength(nome + ": ", font=fonte("segoeuib.ttf", 26)), y + 18), msg, font=fonte("segoeui.ttf", 26), fill="white", anchor="lm")
        y += 58
    d.rectangle((0, H - TB, W, H), fill="#1c1f26")
    d.rounded_rectangle((16, H - TB + 14, 50, H - 14), 7, fill="#5b8def")
    for i, cor in enumerate(["#f0b429", "#9b6dff", "#3ccf91", "#e5534b", "#46b1ff"]):
        d.rounded_rectangle((80 + i * 54, H - TB + 14, 112 + i * 54, H - 14), 7, fill=cor)
    d.text((W - 24, H - TB + 19), hora, font=fonte("segoeuib.ttf", 30), fill="#f2f4f8", anchor="rm")
    d.text((W - 24, H - TB + 47), data, font=fonte("segoeui.ttf", 27), fill="#f2f4f8", anchor="rm")
    return tela


def fundo_desfocado(fundo, W=1080, H=1920):
    bg = fundo.resize((int(fundo.width * H / fundo.height), H), Image.LANCZOS)
    bg = bg.crop(((bg.width - W) // 2, 0, (bg.width - W) // 2 + W, H)).filter(ImageFilter.GaussianBlur(28))
    return ImageEnhance.Brightness(bg).enhance(0.45)


def recorte_live(cap, legenda, x0=600):
    W, H = 1080, 1920
    cr = cap.crop((x0, 0, 1920, 1080))
    cr = cr.resize((W, int(cr.height * W / cr.width)), Image.LANCZOS)
    im = fundo_desfocado(cap)
    y = (H - cr.height) // 2 + 80
    im.paste(cr, (0, y))
    d = ImageDraw.Draw(im)
    ft = fonte("impact.ttf", 92)
    for k, linha in enumerate(legenda):
        contorno(d, (W // 2, y - 230 + k * 105), linha, ft, w=7)
    return im


CHAT_2611 = [("tati_gomes", "#ff8fab", "KKKKKKKKKKKKK"), ("caju_play", "#5cff9b", "morreu NA ESCADA de novo"), ("dudu_ce", "#4dd2ff", "o grito kkkkk"),
             ("lia.mts", "#ffd400", "22:40 e ele já pulou"), ("bigode_fds", "#ff9a5a", "a cadeira voou"), ("tati_gomes", "#ff8fab", "CLIPA ISSO")]
CHAT_1510 = [("tati_gomes", "#ff8fab", "KKKKKKKKKKKKKKK"), ("caju_play", "#5cff9b", "O BONECOOOO"), ("dudu_ce", "#4dd2ff", "ele gritou fino"),
             ("rafinha_br", "#ffd400", "kkkkkkkkk socorro"), ("lia.mts", "#ff9a5a", "eu chorei de rir")]


@pos("VID_20261015_235012.mp4")
def live_boneco(mid):
    cap = captura("jogo_boneco", "cam_grito", "23:41", "15/10/2026", "2.316", CHAT_1510, titulo_live="HOSPITAL ABANDONADO PARTE 2")
    im = recorte_live(cap, ["O BONECO APARECEU", "E ELE GRITOU KKKK"])
    return celular(im, ruido=2, vinheta=0.0, nitidez=0.3, jpeg=82)


@pos("VID_20261127_023015.mp4")
def live_escada(mid):
    cap = captura("jogo_escada", "cam_pulo", "22:40", "26/11/2026", "4.187", CHAT_2611)
    im = recorte_live(cap, ["ELE PULOU DA CADEIRA", "NA ESCADA KKKKK"])
    return celular(im, ruido=2, vinheta=0.0, nitidez=0.3, jpeg=82)


@pos("VID_20261127_200019.mp4")
def prova_tati(mid):
    W, H = 1080, 1920
    cap = captura("jogo_escada", "cam_pulo", "22:40", "26/11/2026", "4.187", CHAT_2611)
    esq = cap.crop((1000, 0, 1920, 1080))
    esq = esq.resize((540, int(1080 * 540 / 920)), Image.LANCZOS)
    im = Image.new("RGB", (W, H), "#0e0e12")
    y = 560
    im.paste(esq, (0, y))
    d = ImageDraw.Draw(im)
    d.rectangle((540, y, W, y + esq.height), fill="#18181c")
    d.text((560, y + 20), "chat da live", font=fonte("segoeuib.ttf", 30), fill="#bbbbbb")
    msgs = [("22:40", "caju_play", "#5cff9b", "MORREU NA ESCADA"), ("22:40", "dudu_ce", "#4dd2ff", "kkkkkkkkk o pulo"), ("22:40", "lia.mts", "#ffd400", "a cadeira foi junto"),
            ("22:41", "tati_gomes", "#ff8fab", "clipa clipa"), ("22:41", "bigode_fds", "#ff9a5a", "escada maldita"), ("22:41", "rafinha_br", "#c9a0ff", "4 mil vendo ele sofrer")]
    yy = y + 70
    for hora, nome, cor, txt in msgs:
        d.text((560, yy), hora, font=fonte("consolab.ttf", 28), fill="#ffffff")
        d.text((660, yy), nome, font=fonte("segoeuib.ttf", 28), fill=cor)
        d.text((560, yy + 36), txt, font=fonte("segoeui.ttf", 28), fill="#e8e8e8")
        yy += 92
    ft = fonte("impact.ttf", 84)
    contorno(d, (W // 2, 220), "ELE TAVA AO VIVO", ft, w=7)
    contorno(d, (W // 2, 320), "ÀS 22:40", ft, fill="#ffe14a", w=7)
    contorno(d, (W // 2, 440), "(provas abaixo)", fonte("segoeuib.ttf", 54), w=5)
    d.line((540, y, 540, y + esq.height), fill="#ff2d55", width=4)
    contorno(d, (W // 2, y + esq.height + 140), "relógio do PC: 22:40 26/11", fonte("segoeuib.ttf", 52), w=5)
    contorno(d, (W // 2, y + esq.height + 220), "4.187 pessoas assistindo", fonte("segoeuib.ttf", 52), w=5)
    return celular(im, ruido=1, vinheta=0.0, nitidez=0.2, jpeg=82)


@pos("VID_20261126_210000.mp4")
def capa_live(mid):
    im = ImageEnhance.Contrast(abrir("cam_lanterna").resize((1080, 1920), Image.LANCZOS)).enhance(1.1)
    d = ImageDraw.Draw(im, "RGBA")
    W, H = im.size
    d.rounded_rectangle((40, 60, 300, 140), 20, fill="#ff2d55")
    d.text((170, 100), "AO VIVO", font=fonte("segoeuib.ttf", 48), fill="white", anchor="mm")
    ft = fonte("impact.ttf", 150)
    for k, l in enumerate(["MARATONA", "DE TERROR", "ATÉ CAIR"]):
        contorno(d, (W // 2, 330 + k * 160), l, ft, fill="#ffffff" if k < 2 else "#c9a0ff", w=10)
    contorno(d, (W // 2, H - 170), "@kraken_ce  hoje 21h", fonte("segoeuib.ttf", 58), w=5)
    return celular(im, ruido=3, vinheta=0.15, nitidez=0.3, jpeg=84)


def card_print(linhas, larg=520, tit=None, cor_tit="#1d9bf0"):
    alt = 70 + 52 * len(linhas)
    c = Image.new("RGB", (larg, alt), "white")
    d = ImageDraw.Draw(c)
    if tit:
        d.ellipse((20, 16, 64, 60), fill=cor_tit)
        d.text((78, 38), tit, font=fonte("segoeuib.ttf", 30), fill="#111", anchor="lm")
    for k, l in enumerate(linhas):
        d.text((24, 80 + k * 52), l, font=fonte("segoeui.ttf", 30), fill="#222")
    return c


@pos("VID_20261127_130002.mp4")
def fernando(mid):
    im = abrir(mid)
    W, H = im.size
    a = card_print(["vamo derrubar a MegaLar", "salve pro pessoal de Fortaleza"], tit="Kraken (fórum)", cor_tit="#444444")
    b = card_print(["streamer de terror", "Fortaleza, CE"], tit="@Kraken_CE", cor_tit="#9b5cff")
    for c, (x, y, ang) in ((a, (60, 330, 6)), (b, (500, 760, -5))):
        cr = c.rotate(ang, expand=True, fillcolor=(0, 0, 0))
        m = Image.new("L", c.size, 255).rotate(ang, expand=True)
        im.paste(Image.new("RGB", cr.size, "black"), (x + 12, y + 14), m.filter(ImageFilter.GaussianBlur(8)))
        im.paste(cr, (x, y), m)
    d = ImageDraw.Draw(im)
    verm = "#ff1f1f"
    d.ellipse((90, 420, 330, 520), outline=verm, width=9)
    d.ellipse((540, 840, 800, 930), outline=verm, width=9)
    d.line((330, 480, 580, 830), fill=verm, width=12)
    d.polygon([(580, 830), (540, 815), (575, 785)], fill=verm)
    ft = fonte("impact.ttf", 118)
    contorno(d, (W // 2, H - 470), "MESMO NICK =", ft, w=9)
    contorno(d, (W // 2, H - 340), "MESMA PESSOA", ft, fill="#ffe14a", w=9)
    return celular(im, ruido=3, vinheta=0.12, nitidez=0.3, jpeg=82)


EXTRA = {"IMG_iphone15_promo.jpg": promo_ze}


def processar(mid):
    if mid in EXTRA:
        im = EXTRA[mid]()
    elif mid in POS:
        f, kw = POS[mid]
        im = f(mid, **kw)
    else:
        im = simples(mid, **AJUSTES.get(mid, {}))
    salvar_webp(im, mid)


if __name__ == "__main__":
    internos = ("teste", "cam_", "jogo_")
    ids = SO or sorted({f[:-4] for f in os.listdir(PNG) if f.endswith(".png") and not f.startswith(internos)} | set(EXTRA) | set(POS))
    for mid in ids:
        try:
            processar(mid)
        except FileNotFoundError as e:
            print("falta", mid, e)
