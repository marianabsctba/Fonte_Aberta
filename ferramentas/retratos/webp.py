# Converte os PNG renderizados na besafe2 para WebP (qualidade 90) em public/retratos.
# Uso: py -3.12 webp.py <pasta_com_png> [qualidade]
import sys, os, glob
from PIL import Image

origem = sys.argv[1]
q = int(sys.argv[2]) if len(sys.argv) > 2 else 90
destino = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "public", "retratos")
os.makedirs(destino, exist_ok=True)
total = 0
for f in sorted(glob.glob(os.path.join(origem, "*.png"))):
    nome = os.path.splitext(os.path.basename(f))[0]
    saida = os.path.join(destino, nome + ".webp")
    Image.open(f).convert("RGB").save(saida, "WEBP", quality=q, method=6)
    t = os.path.getsize(saida)
    total += t
    print(f"{nome:12s} {t / 1024:6.1f} KB")
print(f"total {total / 1024:.1f} KB")
