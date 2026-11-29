# Baixa miniaturas de HDRIs do Poly Haven e monta uma folha de contato para escolher fundos.
# Uso (Windows): py -3.12 folha_contato.py <saida.jpg> nome1 nome2 ...
import sys, io, urllib.request
from PIL import Image, ImageDraw

saida, nomes = sys.argv[1], sys.argv[2:]
W, H = 384, 192
cols = 4
folha = Image.new("RGB", (cols * W, ((len(nomes) + cols - 1) // cols) * (H + 18)), "white")
d = ImageDraw.Draw(folha)
for i, n in enumerate(nomes):
    url = f"https://cdn.polyhaven.com/asset_img/thumbs/{n}.png?width={W}&height={H}"
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "fa-fotos"})
        im = Image.open(io.BytesIO(urllib.request.urlopen(req, timeout=30).read())).convert("RGB").resize((W, H))
    except Exception as e:
        im = Image.new("RGB", (W, H), "gray")
    x, y = (i % cols) * W, (i // cols) * (H + 18)
    folha.paste(im, (x, y))
    d.text((x + 4, y + H + 2), n, fill="black")
folha.save(saida, quality=85)
