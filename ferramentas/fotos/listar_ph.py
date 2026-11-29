# Lista os assets do Poly Haven (json da API pública) com categorias, para escolher o que baixar.
# Uso: python3 listar_ph.py <hdris.json|models.json|textures.json>
import json, sys
d = json.load(open(sys.argv[1]))
for k, v in sorted(d.items()):
    print(k, "|", ",".join(v.get("categories", [])), "|", ",".join(v.get("tags", []))[:120])
