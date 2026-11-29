# Baixa assets CC0 do Poly Haven pela API pública (api.polyhaven.com / dl.polyhaven.org).
# Uso (na besafe2): python3 baixar_ph.py <pasta_assets> hdri:nome[:res] modelo:nome[:res] textura:nome[:res] ...
# HDRI vai para hdri/<nome>_<res>.hdr; modelo em gltf para modelos/<nome>/; textura (cor, rugosidade, normal) para texturas/<nome>/.
import json, os, sys, urllib.request

UA = {"User-Agent": "fa-fotos"}
BASE = sys.argv[1]


def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120).read()


def salvar(url, destino):
    if os.path.exists(destino) and os.path.getsize(destino) > 0:
        return
    os.makedirs(os.path.dirname(destino), exist_ok=True)
    dados = get(url)
    with open(destino + ".tmp", "wb") as f:
        f.write(dados)
    os.replace(destino + ".tmp", destino)
    print("ok", destino, len(dados) // 1024, "KB")


for item in sys.argv[2:]:
    partes = item.split(":")
    tipo, nome = partes[0], partes[1]
    res = partes[2] if len(partes) > 2 else ("4k" if tipo == "hdri" else "2k")
    info = json.loads(get(f"https://api.polyhaven.com/info/{nome}"))
    if "CC0" not in json.dumps(info.get("license", "CC0")) and info.get("license") not in (None, "CC0"):
        print("PULADO (licença)", nome)
        continue
    arqs = json.loads(get(f"https://api.polyhaven.com/files/{nome}"))
    try:
        if tipo == "hdri":
            salvar(arqs["hdri"][res]["hdr"]["url"], os.path.join(BASE, "hdri", f"{nome}_{res}.hdr"))
        elif tipo == "modelo":
            g = arqs["gltf"][res]["gltf"]
            pasta = os.path.join(BASE, "modelos", nome)
            salvar(g["url"], os.path.join(pasta, os.path.basename(g["url"])))
            for rel, v in g.get("include", {}).items():
                salvar(v["url"], os.path.join(pasta, rel))
        elif tipo == "textura":
            pasta = os.path.join(BASE, "texturas", nome)
            for mapa, chave in (("Diffuse", "cor"), ("Rough", "rug"), ("nor_gl", "nor"), ("Displacement", "disp")):
                if mapa in arqs and res in arqs[mapa]:
                    fmt = "jpg" if "jpg" in arqs[mapa][res] else "png"
                    salvar(arqs[mapa][res][fmt]["url"], os.path.join(pasta, f"{chave}.{fmt}"))
    except KeyError as e:
        print("FALHOU", item, e)
