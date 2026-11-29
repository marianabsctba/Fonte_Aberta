# Retratos de perfil do elenco do Fonte Aberta, gerados com MakeHuman (MPFB 2.0.18, assets CC0) no Blender 4.2 (Cycles na CPU).
# Uso (na besafe2): /opt/blender-4.2/blender -b --factory-startup -P gerar.py -- <pasta_saida> [ids...]
# Sai <id>.png (512x512); a conversão para WebP fica em webp.py. Sem ids, gera o elenco inteiro.
import bpy, bmesh, sys, os, glob, math, random
from mathutils import Vector, Matrix
import addon_utils

addon_utils.enable("bl_ext.user_default.mpfb", default_set=True)
from bl_ext.user_default.mpfb.services.humanservice import HumanService
from bl_ext.user_default.mpfb.services.locationservice import LocationService
from bl_ext.user_default.mpfb.services.targetservice import TargetService

args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else ["saida"]
SAIDA = args[0]
SO = set(args[1:])
os.makedirs(SAIDA, exist_ok=True)
DADOS = LocationService.get_user_data()
ALVOS = LocationService.get_mpfb_data("targets")
AMOSTRAS = int(os.environ.get("AMOSTRAS", "160"))


def achar(tipo, nome, ext="mhclo"):
    r = glob.glob(os.path.join(DADOS, tipo, nome, "*." + ext)) or glob.glob(os.path.join(DADOS, tipo, nome + "*", "*." + ext))
    if not r:
        raise RuntimeError(f"não achei {tipo}/{nome}")
    return r[0]


def idade(anos):
    return 0.1875 + (anos - 11) / 14 * 0.3125 if anos <= 25 else 0.5 + (anos - 25) / 65 * 0.5


def rgb(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


PARDO = {"african": 0.45, "caucasian": 0.47, "asian": 0.08}
OLHO = {"castanho": ("#3b2412", "#6b4424"), "escuro": ("#1e130b", "#3d2615"), "azul": ("#4a6a86", "#8fa9bf"),
        "verde": ("#4d5a32", "#7f8a55"), "mel": ("#5a3a16", "#9a6a2c"), "cinza": ("#56606a", "#9aa4ad")}

# Cada pessoa: corpo (macro), pele, rosto (alvos extras), cabelo e cor, roupa e cor, acessórios, fundo e câmera.
# roupa: lista de (asset, modo, cores) com modo "tinta" (mantém o tecido e troca a cor), "lisa" (cor única) ou "estampa".
SPECS = [
    dict(id="vera", f=1, anos=58, raca="caucasian", peso=0.5, musc=0.45, alt=0.5, pele="middleage_caucasian_female", olho="azul",
         rosto=[("head/head-age-incr", 0.8), ("eyes/l-eye-bag-incr", 0.5), ("eyes/r-eye-bag-incr", 0.5), ("mouth/mouth-laugh-lines-in", 0.6), ("neck/neck-double-incr", 0.2), ("head/head-oval", 0.5), ("nose/nose-hump-incr", 0.25), ("cheek/l-cheek-bones-incr", 0.3), ("cheek/r-cheek-bones-incr", 0.3), ("mouth/mouth-lowerlip-volume-decr", 0.3)],
         sorriso=0.25, cabelo="short02", cor_cabelo="#b9b6b0", sobrancelha="eyebrow003", cor_sobrancelha="#8a8580",
         roupa=[("female_elegantsuit01", "lisa", ["#2c3a4f"])], oculos=dict(cor="#2a2522", forma="retangular", espessura=1.0),
         fundo=dict(tipo="escritorio", cor="#c9c2b6", luzes="#ffe2b0"), giro=-12),
    dict(id="bruna", f=1, anos=31, raca={"caucasian": 0.6, "african": 0.35, "asian": 0.05}, peso=0.48, musc=0.45, alt=0.45, pele="callharvey3d_midtoned_female", tom=("#8a5a3c", 0.35), olho="castanho",
         rosto=[("head/head-round", 0.3), ("mouth/mouth-upperlip-volume-incr", 0.3), ("eyebrows/eyebrows-angle-up", 0.4)],
         sorriso=0.35, assimetria=0.6, cabelo="long01", cor_cabelo="#2e1d13", sobrancelha="eyebrow004",
         roupa=[("toigo_fisherman_sweater", "lisa", ["#3d4a3c"])],
         fundo=dict(tipo="parede", cor="#d98f5c"), giro=14),
    dict(id="helio", f=0, anos=63, raca="caucasian", peso=0.68, musc=0.45, alt=0.5, pele="middleage_caucasian_male", olho="castanho",
         rosto=[("head/head-square", 0.4), ("nose/nose-scale-horiz-incr", 0.3), ("nose/nose-point-width-incr", 0.4), ("chin/chin-width-incr", 0.3), ("neck/neck-double-incr", 0.4)],
         sorriso=0.2, cabelo=None, sobrancelha="eyebrow007", cor_sobrancelha="#5b534c",
         roupa=[("male_elegantsuit01", "tinta", ["#3a3e46"])],
         fundo=dict(tipo="escritorio", cor="#8a6e55", luzes="#ffd59a"), giro=-8),
    dict(id="nelson", f=0, anos=45, raca=PARDO, peso=0.62, musc=0.45, alt=0.5, pele="middleage_african_male", tom=("#a06c48", 0.35), olho="escuro",
         rosto=[("eyes/l-eye-bag-incr", 0.9), ("eyes/r-eye-bag-incr", 0.9), ("eyes/l-eye-bag-height-incr", 0.5), ("eyes/r-eye-bag-height-incr", 0.5), ("head/head-fat-incr", 0.3), ("eyes/l-eye-height2-decr", 0.3), ("eyes/r-eye-height2-decr", 0.3)],
         sorriso=0.0, expr=[("eyebrows-left-inner-up", 0.55), ("eyebrows-right-inner-up", 0.55), ("eye-left-closure", 0.22), ("eye-right-closure", 0.22), ("mouth-depression", 0.25)], cabelo="short02", cor_cabelo="#231a14", sobrancelha="eyebrow006",
         roupa=[("namuhekam_male_polo_shirt", "lisa", ["#1f3450"])],
         fundo=dict(tipo="escritorio", cor="#9aa3ab", luzes="#dfefff"), giro=10),
    dict(id="thiago", f=0, anos=27, raca="caucasian", peso=0.3, musc=0.35, alt=0.6, pele="young_caucasian_male", olho="castanho",
         rosto=[("head/head-oval", 0.4), ("cheek/l-cheek-volume-decr", 0.4), ("cheek/r-cheek-volume-decr", 0.4), ("nose/nose-scale-vert-incr", 0.3), ("chin/chin-prominent-incr", 0.2)],
         sorriso=0.15, assimetria=0.5, cabelo="short02", cor_cabelo="#5a4230", sobrancelha="eyebrow010",
         roupa=[("toigo_fisherman_sweater", "lisa", ["#3b3d42"])],
         fundo=dict(tipo="gamer", cor="#15131c", luzes="#7a3cff", luzes2="#00d0ff"), giro=-10),
    dict(id="jessica", f=1, anos=26, raca="caucasian", peso=0.5, musc=0.4, alt=0.4, pele="young_caucasian_female", olho="mel",
         rosto=[("head/head-round", 0.35), ("cheek/l-cheek-volume-incr", 0.3), ("cheek/r-cheek-volume-incr", 0.3), ("nose/nose-point-up", 0.3)],
         sorriso=0.85, cabelo="long01", cor_cabelo="#6a4127", sobrancelha="eyebrow002",
         roupa=[("joepal_crude_t-shirt_female", "lisa", ["#f2b8c6"])],
         fundo=dict(tipo="cozinha", cor="#f3e6d3", luzes="#ffd9a0"), giro=12),
    dict(id="sueli", f=1, anos=59, raca="caucasian", peso=0.72, musc=0.4, alt=0.38, pele="middleage_caucasian_female", olho="castanho",
         rosto=[("head/head-round", 0.4), ("neck/neck-double-incr", 0.3), ("cheek/l-cheek-volume-incr", 0.3), ("cheek/r-cheek-volume-incr", 0.3)],
         sorriso=0.7, cabelo="short02", cor_cabelo="#6e2226", sobrancelha="eyebrow001", cor_sobrancelha="#4a3028",
         roupa=[("toigo_fisherman_sweater", "estampa", ["#1d4f7a", "#f0d36a", "#e46a6a", "#f6efe2"])],
         fundo=dict(tipo="sala", cor="#d8cdb8", luzes="#ffe8c0"), giro=-14),
    dict(id="luana", f=1, anos=27, raca=PARDO, peso=0.42, musc=0.45, alt=0.55, pele="callharvey3d_midtoned_female", tom=("#7c4f33", 0.3), olho="escuro",
         rosto=[("head/head-invertedtriangular", 0.3), ("mouth/mouth-lowerlip-volume-incr", 0.3), ("nose/nose-scale-horiz-decr", 0.2)],
         sorriso=0.5, cabelo="long01", cor_cabelo="#0e0b0a", sobrancelha="eyebrow005",
         roupa=[("toigo_basic_tucked_t-shirt", "lisa", ["#d6d0c4"])],
         fundo=dict(tipo="rua", cor="#88a0a8", luzes="#ffe9c4"), giro=10),
    dict(id="chico", f=0, anos=22, raca={"african": 0.5, "caucasian": 0.42, "asian": 0.08}, peso=0.45, musc=0.45, alt=0.45, pele="young_african_male", tom=("#9a6a46", 0.25), olho="escuro",
         rosto=[("head/head-oval", 0.3), ("nose/nose-flaring-incr", 0.2), ("mouth/mouth-upperlip-volume-incr", 0.2)],
         sorriso=0.7, cabelo="afro01", cor_cabelo="#160f0b", sobrancelha="eyebrow006",
         roupa=[("elvs_crude_t-shirt_male", "lisa", ["#e5e1d8"])], headset="#1b1b1f",
         fundo=dict(tipo="gamer", cor="#120f18", luzes="#ff2fa0", luzes2="#29e07a"), giro=8),
    dict(id="tati", f=1, anos=24, raca="caucasian", peso=0.45, musc=0.4, alt=0.45, pele="young_caucasian_female", olho="verde",
         rosto=[("head/head-oval", 0.3), ("nose/nose-scale-horiz-decr", 0.2), ("eyes/l-eye-scale-incr", 0.15), ("eyes/r-eye-scale-incr", 0.15)],
         sorriso=0.55, cabelo="long01", cor_cabelo="#e0559b", sobrancelha="eyebrow002", cor_sobrancelha="#3a2820",
         roupa=[("joepal_crude_t-shirt_female", "lisa", ["#1d1d22"])],
         fundo=dict(tipo="liso", cor="#77c8c0"), giro=-12),
    dict(id="wellington", f=0, anos=41, raca="african", peso=0.6, musc=0.5, alt=0.6, pele="middleage_african_male", olho="escuro",
         rosto=[("head/head-rectangular", 0.3), ("forehead/forehead-scale-vert-incr", 0.5), ("nose/nose-flaring-incr", 0.2)],
         sorriso=0.2, cabelo="short01", cor_cabelo="#0d0a08", entradas=0.6, sobrancelha="eyebrow006",
         roupa=[("male_casualsuit01", "tinta", ["#9fb6d4"])],
         fundo=dict(tipo="escritorio", cor="#b8b4ac", luzes="#f2f6ff"), giro=-10),
    dict(id="priscila", f=1, anos=38, raca={"asian": 0.85, "caucasian": 0.15, "african": 0.0}, peso=0.42, musc=0.4, alt=0.4, pele="middleage_asian_female", olho="escuro",
         rosto=[("head/head-oval", 0.4), ("mouth/mouth-lowerlip-volume-incr", 0.2)],
         sorriso=0.55, cabelo="ponytail01", cor_cabelo="#110d0c", sobrancelha="eyebrow001",
         roupa=[("female_elegantsuit01", "lisa", ["#c9c4d6"])],
         fundo=dict(tipo="rua", cor="#a9b89a", luzes="#fff1d0"), giro=12),
    dict(id="jorge", f=0, anos=70, raca="caucasian", peso=0.75, musc=0.4, alt=0.42, pele="middleage_caucasian_male", olho="castanho",
         rosto=[("head/head-round", 0.4), ("nose/nose-volume-incr", 0.4), ("nose/nose-scale-horiz-incr", 0.2), ("ears/l-ear-scale-incr", 0.4), ("ears/r-ear-scale-incr", 0.4), ("neck/neck-double-incr", 0.5)],
         sorriso=0.75, cabelo="short01", cor_cabelo="#e2e0dc", entradas=0.8, sobrancelha="eyebrow008", cor_sobrancelha="#cfcac4",
         roupa=[("male_casualsuit03", "tinta", ["#7f9a73"])],
         fundo=dict(tipo="quintal", cor="#7a9a62", luzes="#fff3cf"), giro=10),
    dict(id="otavio", f=0, anos=52, raca="caucasian", peso=0.5, musc=0.5, alt=0.65, pele="middleage_caucasian_male", olho="verde",
         rosto=[("head/head-square", 0.35), ("chin/chin-prominent-incr", 0.3), ("chin/chin-width-incr", 0.2), ("nose/nose-scale-vert-incr", 0.15)],
         sorriso=0.7, cabelo="short02", cor_cabelo="#8e8882", sobrancelha="eyebrow007", cor_sobrancelha="#5a524b",
         roupa=[("male_casualsuit01", "tinta", ["#f2f4f7"])],
         fundo=dict(tipo="palco", cor="#1d2a3c", luzes="#5aa0ff"), giro=-8),
    dict(id="debora", f=1, anos=35, raca=PARDO, peso=0.55, musc=0.4, alt=0.5, pele="callharvey3d_midtoned_female", tom=("#7e5034", 0.3), olho="castanho",
         rosto=[("head/head-oval", 0.3), ("cheek/l-cheek-bones-incr", 0.2), ("cheek/r-cheek-bones-incr", 0.2)],
         sorriso=0.4, cabelo="ponytail01", cor_cabelo="#3b2618", sobrancelha="eyebrow002",
         roupa=[("female_elegantsuit01", "lisa", ["#f4f1ea"])], cracha="#e2571e",
         fundo=dict(tipo="escritorio", cor="#d7d3c8", luzes="#f8fbff"), giro=12),
    dict(id="marcos", f=0, anos=44, raca="caucasian", peso=0.7, musc=0.5, alt=0.5, pele="toigo_light_skin_male_bronze", olho="escuro",
         rosto=[("nose/nose-hump-incr", 0.6), ("nose/nose-scale-vert-incr", 0.3), ("nose/nose-point-down", 0.2), ("eyebrows/eyebrows-trans-down", 0.3), ("head/head-fat-incr", 0.3)],
         sorriso=0.6, cabelo="short04", cor_cabelo="#15100d", sobrancelha="eyebrow009",
         roupa=[("namuhekam_male_polo_shirt", "lisa", ["#e2571e"])], emblema="#ffffff",
         fundo=dict(tipo="loja", cor="#e9e4da", luzes="#fff6e0"), giro=-10),
    dict(id="kaique", f=0, anos=20, raca=PARDO, peso=0.32, musc=0.4, alt=0.5, pele="young_african_male", tom=("#a8744e", 0.4), olho="escuro",
         rosto=[("head/head-oval", 0.3), ("cheek/l-cheek-volume-decr", 0.3), ("cheek/r-cheek-volume-decr", 0.3), ("ears/l-ear-flap-incr", 0.3), ("ears/r-ear-flap-incr", 0.3)],
         sorriso=0.1, cabelo="short01", cor_cabelo="#1a120d", sobrancelha="eyebrow006",
         roupa=[("elvs_crude_t-shirt_male", "lisa", ["#5b5f66"])],
         fundo=dict(tipo="quarto", cor="#3a4150", luzes="#9ab8ff"), giro=10),
    dict(id="patricia", f=1, anos=39, raca="caucasian", peso=0.45, musc=0.45, alt=0.6, pele="middleage_caucasian_female", olho="verde",
         rosto=[("head/head-oval", 0.4), ("nose/nose-scale-vert-incr", 0.2), ("mouth/mouth-scale-horiz-incr", 0.2)],
         sorriso=0.35, cabelo="ponytail01", cor_cabelo="#3b2a20", sobrancelha="eyebrow005", oculos=dict(cor="#141414", forma="retangular", espessura=1.6),
         roupa=[("female_casualsuit01", "lisa", ["#b58b2e"])],
         fundo=dict(tipo="redacao", cor="#b6bec4", luzes="#e8f2ff"), giro=-12),
    dict(id="fernando", f=0, anos=33, raca="caucasian", peso=0.45, musc=0.62, alt=0.6, pele="toigo_light_skin_male_bronze", olho="castanho",
         rosto=[("head/head-square", 0.3), ("chin/chin-prominent-incr", 0.3), ("cheek/l-cheek-bones-incr", 0.3), ("cheek/r-cheek-bones-incr", 0.3)],
         sorriso=1.0, sorriso_aberto=True, expr=[("mouth-upward-retraction", 0.3), ("eyebrows-left-up", 0.3), ("eyebrows-right-up", 0.3)], cabelo="short04", cor_cabelo="#2b1c12", sobrancelha="eyebrow010",
         roupa=[("elvs_crude_t-shirt_male", "lisa", ["#131316"])],
         fundo=dict(tipo="liso", cor="#f2c14e"), giro=6),
    dict(id="rafa", f=0, anos=30, raca="asian", peso=0.42, musc=0.45, alt=0.55, pele="young_asian_male", olho="escuro",
         rosto=[("head/head-oval", 0.3), ("nose/nose-scale-horiz-decr", 0.2), ("mouth/mouth-lowerlip-volume-incr", 0.2)],
         sorriso=0.55, cabelo="short04", cor_cabelo="#0f0c0b", sobrancelha="eyebrow006", oculos=dict(cor="#6b6f75", forma="redonda", espessura=0.7, metal=True),
         roupa=[("male_casualsuit03", "tinta", ["#4f6f8f"])],
         fundo=dict(tipo="estante", cor="#a58e72", luzes="#ffe0b0"), giro=12),
    dict(id="cida", f=1, anos=67, raca={"african": 0.55, "caucasian": 0.45, "asian": 0.0}, peso=0.65, musc=0.35, alt=0.32, pele="middleage_african_female", olho="castanho",
         rosto=[("head/head-round", 0.4), ("cheek/l-cheek-volume-incr", 0.3), ("cheek/r-cheek-volume-incr", 0.3), ("neck/neck-double-incr", 0.3)],
         sorriso=0.8, cabelo="short02", cor_cabelo="#e8e6e2", sobrancelha="eyebrow001", cor_sobrancelha="#8a8480",
         roupa=[("toigo_fisherman_sweater", "lisa", ["#9d7bb0"])],
         fundo=dict(tipo="sala", cor="#e6d3bf", luzes="#ffe2b8"), giro=10),
    dict(id="anderson", f=0, anos=29, raca=PARDO, peso=0.48, musc=0.5, alt=0.55, pele="young_african_male", tom=("#b07a52", 0.35), olho="mel",
         rosto=[("head/head-diamond", 0.3), ("chin/chin-prominent-incr", 0.2), ("eyebrows/eyebrows-angle-up", 0.2), ("asym/asym-mouth-1-l", 0.8), ("asym/asym-brown-1-r", 0.6)],
         sorriso=0.75, expr=[("eyebrows-right-up", 0.35), ("eye-left-slit", 0.2)], cabelo="short02", cor_cabelo="#1c140e", sobrancelha="eyebrow010",
         roupa=[("male_casualsuit01", "tinta", ["#ecd6d8"])],
         fundo=dict(tipo="rua", cor="#c9b79a", luzes="#ffd890"), giro=-10),
]


# ------------------------------------------------------------------ montagem do humano

def limpar():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    addon_utils.enable("bl_ext.user_default.mpfb", default_set=True)


def raca_dict(r):
    if isinstance(r, dict):
        return dict(r)
    d = {"asian": 0.05, "caucasian": 0.05, "african": 0.05}
    d[r] = 0.9
    return d


def carregar_alvo(base, rel, peso, nome=None):
    caminho = os.path.join(ALVOS, rel + ".target.gz")
    if not os.path.exists(caminho):
        print("AVISO alvo ausente", rel)
        return
    TargetService.load_target(base, caminho, weight=peso, name=nome or rel.replace("/", "_"))


def expressao(base, s):
    raca = raca_dict(s["raca"])
    pasta = os.path.join(ALVOS, "expression", "units", max(raca, key=raca.get))
    sor = s.get("sorriso", 0.3)
    partes = [("mouth-corner-puller", 0.25 + 0.6 * sor), ("eye-left-slit", 0.12 * sor), ("eye-right-slit", 0.12 * sor)] if sor > 0 else []
    if s.get("sorriso_aberto"):
        partes += [("mouth-open", 0.12), ("mouth-elevation", 0.25)]
    if s.get("assimetria"):
        partes += [("eyebrows-left-up", 0.25 * s["assimetria"])]
    partes += s.get("expr", [])
    for i, (arq, peso) in enumerate(partes):
        c = os.path.join(pasta, arq + ".target.gz")
        if os.path.exists(c):
            TargetService.load_target(base, c, weight=peso, name=f"exp{i}_" + arq)
        else:
            print("AVISO expressão ausente", arq)
    # cada rosto ganha uma assimetria própria, pequena (ninguém é simétrico)
    rnd = random.Random("rosto-" + s["id"])
    for grupo in ("eye", "nose", "mouth", "jaw", "cheek", "brown"):
        n = {"eye": 8, "nose": 4, "mouth": 2, "jaw": 3, "cheek": 2, "brown": 2}[grupo]
        rel = f"asym/asym-{grupo}-{rnd.randint(1, n)}-{rnd.choice('lr')}"
        carregar_alvo(base, rel, rnd.uniform(0.15, 0.4), nome="asim_" + grupo)


def tirar_sobreposicao():
    """Peça de baixo perde o que fica escondido sob a de cima (evita recorte serrilhado na cintura)."""
    pass


def criar(s):
    macro = {"gender": 0.0 if s["f"] else 1.0, "age": idade(s["anos"]), "muscle": s["musc"], "weight": s["peso"], "proportions": 0.6,
             "height": s["alt"], "cupsize": 0.5, "firmness": 0.5, "race": raca_dict(s["raca"])}
    base = HumanService.create_human(macro_detail_dict=macro, feet_on_ground=True, scale=0.1)
    for rel, peso in s.get("rosto", []):
        carregar_alvo(base, rel, peso)
    expressao(base, s)
    HumanService.set_character_skin(achar("skins", s["pele"], "mhmat"), base, skin_type="ENHANCED_SSS")
    pele_sss(base)
    pele_detalhe(base, s)
    rig = HumanService.add_builtin_rig(base, "game_engine", import_weights=True)
    rig = rig or next(o for o in bpy.data.objects if o.type == "ARMATURE")
    olhos = HumanService.add_mhclo_asset(achar("eyes", "high-poly"), base, asset_type="Eyes", subdiv_levels=0, material_type="PROCEDURAL_EYES")
    if olhos:
        olhos.name = "olhos"
    cor_olho(olhos, s.get("olho", "castanho"))
    sob = HumanService.add_mhclo_asset(achar("eyebrows", s.get("sobrancelha", "eyebrow001")), base, asset_type="Eyebrows", subdiv_levels=0)
    if sob is not None:
        sob.name = "sobrancelha"
        if s.get("cor_sobrancelha"):
            tingir(sob, s["cor_sobrancelha"], "tinta", alvo_lum=None)
    if s.get("sorriso_aberto"):
        for tipo, nome in (("teeth", "teeth_base"), ("tongue", "tongue01")):
            try:
                HumanService.add_mhclo_asset(achar(tipo, nome), base, asset_type=tipo.capitalize(), subdiv_levels=0)
            except Exception as e:
                print("AVISO", tipo, e)
    HumanService.add_mhclo_asset(achar("eyelashes", "eyelashes02" if s["f"] else "eyelashes01"), base, asset_type="Eyelashes", subdiv_levels=0)
    if s.get("cabelo"):
        h = HumanService.add_mhclo_asset(achar("hair", s["cabelo"]), base, asset_type="Hair", subdiv_levels=0)
        if h:
            h.name = "cabelo"
            tingir(h, s["cor_cabelo"], "tinta")
    for asset, modo, cores in s["roupa"]:
        c = HumanService.add_mhclo_asset(achar("clothes", asset), base, asset_type="Clothes", subdiv_levels=0)
        if c:
            c.name = "roupa_" + asset
            for p in c.data.polygons:
                p.use_smooth = True
            tingir(c, cores[0] if modo != "estampa" else cores, modo)
            if s.get("sem_gravata"):
                tirar_gravata(c)
    base.name = "corpo"
    erodir_mascara(base, aneis=2)
    sd = base.modifiers.new("liso", "SUBSURF")
    sd.levels = 1; sd.render_levels = 2
    return base, rig


def pele_sss(base):
    vistos = set()
    def ajustar(nt):
        if nt is None or nt.name in vistos:
            return
        vistos.add(nt.name)
        for n in nt.nodes:
            if n.type == "BSDF_PRINCIPLED":
                if "Subsurface Scale" in n.inputs and not n.inputs["Subsurface Scale"].links:
                    print("sss", nt.name, n.inputs["Subsurface Scale"].default_value)
                    n.inputs["Subsurface Scale"].default_value = min(n.inputs["Subsurface Scale"].default_value, 0.004)
                if "Subsurface Weight" in n.inputs and not n.inputs["Subsurface Weight"].links:
                    n.inputs["Subsurface Weight"].default_value = min(n.inputs["Subsurface Weight"].default_value, 0.35)
            if n.type == "GROUP":
                ajustar(n.node_tree)
    for sl in base.material_slots:
        if sl.material and sl.material.use_nodes:
            ajustar(sl.material.node_tree)


def pele_detalhe(base, s):
    """Poros mais marcados e, para quem é pardo, o tom da pele puxado para o moreno (mistura de cor do MPFB)."""
    for sl in base.material_slots:
        if not sl.material or not sl.material.use_nodes:
            continue
        for n in sl.material.node_tree.nodes:
            if n.type != "GROUP":
                continue
            ent = n.inputs
            if "Pore strength" in ent:
                ent["Pore strength"].default_value = 0.5
            if "Roughness" in ent:
                ent["Roughness"].default_value = 0.52
            if "SSS strength" in ent:
                ent["SSS strength"].default_value = 0.15
            if "Clearcoat" in ent:
                ent["Clearcoat"].default_value = 0.05
            if s.get("tom") and "colorMixIn" in ent:
                cor, forca = s["tom"]
                ent["colorMixIn"].default_value = (*rgb(cor), 1)
                ent["colorMixInStrength"].default_value = forca


def cor_olho(olhos, nome):
    if not olhos or not olhos.material_slots:
        return
    m = olhos.material_slots[0].material
    menor, maior = OLHO.get(nome, OLHO["castanho"])
    for n in m.node_tree.nodes:
        if n.type == "GROUP":
            for k, v in (("IrisMinorColor", menor), ("IrisMajorColor", maior)):
                if k in n.inputs:
                    n.inputs[k].default_value = (*rgb(v), 1)


def lum_media(img):
    try:
        px = img.pixels[:]
    except Exception:
        return 0.2
    n = len(px) // 4
    passo = max(1, n // 20000)
    soma = cnt = 0.0
    for i in range(0, n, passo):
        a = px[i * 4 + 3]
        if a < 0.5:
            continue
        soma += 0.2126 * px[i * 4] + 0.7152 * px[i * 4 + 1] + 0.0722 * px[i * 4 + 2]
        cnt += 1
    return soma / cnt if cnt else 0.2


def entrada_cor(p):
    """Socket que leva cor ao Principled (pode vir de grupo de nós do MPFB)."""
    return p.inputs["Base Color"]


def tingir(obj, cor, modo, alvo_lum=True):
    """tinta: mantém o desenho do tecido/fio e troca a cor; lisa: cor única com leve trama; estampa: flores e bolinhas."""
    for slot in obj.material_slots:
        m = slot.material
        if not m or not m.use_nodes:
            continue
        nt = m.node_tree
        prin = [n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"]
        if not prin:
            print("AVISO sem principled em", m.name)
            continue
        for p in prin:
            sock = entrada_cor(p)
            origem = sock.links[0].from_socket if sock.links else None
            if modo == "tinta" and origem is not None:
                img = origem.node.image if origem.node.type == "TEX_IMAGE" else None
                media = lum_media(img) if img is not None else 0.25
                bw = nt.nodes.new("ShaderNodeRGBToBW")
                nt.links.new(origem, bw.inputs[0])
                mul = nt.nodes.new("ShaderNodeMix"); mul.data_type = "RGBA"; mul.blend_type = "MULTIPLY"; mul.clamp_result = False
                mul.inputs[0].default_value = 1.0
                ganho = 1.0 / max(media, 0.03)
                c = rgb(cor)
                nt.links.new(bw.outputs[0], mul.inputs[6])
                mul.inputs[7].default_value = (min(c[0] * ganho, 40), min(c[1] * ganho, 40), min(c[2] * ganho, 40), 1)
                lim = nt.nodes.new("ShaderNodeClamp")
                # clamp por canal não existe; Mix com clamp só no fim
                fim = nt.nodes.new("ShaderNodeMix"); fim.data_type = "RGBA"; fim.blend_type = "MIX"; fim.clamp_result = True
                fim.inputs[0].default_value = 0.0
                nt.links.new(mul.outputs[2], fim.inputs[6])
                nt.links.new(fim.outputs[2], sock)
                nt.nodes.remove(lim)
            elif modo == "estampa":
                cores = cor
                co = nt.nodes.new("ShaderNodeTexCoord")
                vor = nt.nodes.new("ShaderNodeTexVoronoi"); vor.inputs["Scale"].default_value = 150
                nt.links.new(co.outputs["Object"], vor.inputs["Vector"])
                rampa = nt.nodes.new("ShaderNodeValToRGB")
                el = rampa.color_ramp.elements
                el[0].position = 0.0; el[0].color = (*rgb(cores[1]), 1)
                el[1].position = 0.22; el[1].color = (*rgb(cores[0]), 1)
                e2 = el.new(0.12); e2.color = (*rgb(cores[2]), 1)
                nt.links.new(vor.outputs["Distance"], rampa.inputs[0])
                cel = nt.nodes.new("ShaderNodeValToRGB")
                cel.color_ramp.interpolation = "CONSTANT"
                ce = cel.color_ramp.elements
                ce[0].position = 0.0; ce[0].color = (*rgb(cores[0]), 1)
                ce[1].position = 0.5; ce[1].color = (*rgb(cores[3]), 1)
                nt.links.new(vor.outputs["Color"], cel.inputs[0])
                mix = nt.nodes.new("ShaderNodeMix"); mix.data_type = "RGBA"
                lim = nt.nodes.new("ShaderNodeMapRange")
                lim.inputs["From Min"].default_value = 0.12; lim.inputs["From Max"].default_value = 0.2
                nt.links.new(vor.outputs["Distance"], lim.inputs["Value"])
                nt.links.new(lim.outputs[0], mix.inputs[0])
                nt.links.new(rampa.outputs[0], mix.inputs[6])
                nt.links.new(cel.outputs[0], mix.inputs[7])
                nt.links.new(mix.outputs[2], sock)
            else:
                c = rgb(cor)
                co = nt.nodes.new("ShaderNodeTexCoord")
                ru = nt.nodes.new("ShaderNodeTexNoise"); ru.inputs["Scale"].default_value = 400; ru.inputs["Detail"].default_value = 2
                nt.links.new(co.outputs["Object"], ru.inputs["Vector"])
                mix = nt.nodes.new("ShaderNodeMix"); mix.data_type = "RGBA"
                nt.links.new(ru.outputs["Fac"], mix.inputs[0])
                mix.inputs[6].default_value = (c[0] * 0.85, c[1] * 0.85, c[2] * 0.85, 1)
                mix.inputs[7].default_value = (min(c[0] * 1.12, 1), min(c[1] * 1.12, 1), min(c[2] * 1.12, 1), 1)
                nt.links.new(mix.outputs[2], sock)
            if "Roughness" in p.inputs and not p.inputs["Roughness"].links and obj.name != "cabelo":
                p.inputs["Roughness"].default_value = max(p.inputs["Roughness"].default_value, 0.75)


def tirar_gravata(c):
    """Terno sem gravata: as faces da faixa central do peito ganham a cor da camisa (posição medida na malha já ajustada)."""
    dg = bpy.context.evaluated_depsgraph_get()
    ev = c.evaluated_get(dg)
    me_ev = ev.to_mesh()
    cent = [c.matrix_world @ f.center for f in me_ev.polygons]
    ev.to_mesh_clear()
    if len(cent) != len(c.data.polygons) or not cent:
        print("AVISO gravata: topologia diferente")
        return
    zmax = max(p.z for p in cent)
    frente = min(p.y for p in cent if p.z > zmax - 0.3)
    mat_ = bpy.data.materials.new("camisa_aberta")
    mat_.use_nodes = True
    mat_.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (*rgb(CAMISA_ABERTA), 1)
    mat_.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.65
    c.data.materials.append(mat_)
    idx = len(c.data.materials) - 1
    n = 0
    for f, ce in zip(c.data.polygons, cent):
        if abs(ce.x) < 0.02 and zmax - 0.32 < ce.z < zmax - 0.035 and ce.y < frente + 0.025:
            f.material_index = idx; n += 1
    print("gravata", n)


CAMISA_ABERTA = "#e9ecef"


def erodir_mascara(base, aneis=2):
    for g in base.vertex_groups:
        if not any(m.type == "MASK" and m.vertex_group == g.name for m in base.modifiers):
            continue
        idx = g.index
        apagar = {v.index for v in base.data.vertices if any(x.group == idx and x.weight > 0.5 for x in v.groups)}
        viz = {}
        for e in base.data.edges:
            a, b = e.vertices
            viz.setdefault(a, []).append(b); viz.setdefault(b, []).append(a)
        for _ in range(aneis):
            borda = {v for v in apagar if any(n not in apagar for n in viz.get(v, []))}
            apagar -= borda
        g.remove([v.index for v in base.data.vertices])
        g.add(list(apagar), 1.0, "REPLACE")


# ------------------------------------------------------------------ pose e geometria auxiliar

def girar_osso(rig, nome, eixo, ang):
    pb = rig.pose.bones.get(nome)
    if not pb:
        return
    bpy.context.view_layer.update()
    cab = pb.head.copy()
    R = Matrix.Translation(cab) @ Matrix.Rotation(ang, 4, eixo) @ Matrix.Translation(-cab)
    pb.matrix = R @ pb.matrix
    bpy.context.view_layer.update()


def pose(rig, s):
    bpy.context.view_layer.objects.active = rig
    for lado, sinal in (("l", 1), ("r", -1)):
        pb = rig.pose.bones.get("upperarm_" + lado)
        if not pb:
            continue
        # abaixa o braço (A-pose do MakeHuman fica com ombro erguido no retrato)
        antes = (rig.matrix_world @ pb.tail).z
        girar_osso(rig, "upperarm_" + lado, "Y", 0.42 * sinal)
        if (rig.matrix_world @ pb.tail).z > antes:
            girar_osso(rig, "upperarm_" + lado, "Y", -0.84 * sinal)
    random.seed(s["id"])
    girar_osso(rig, "head", "Y", random.uniform(-0.06, 0.06))
    girar_osso(rig, "neck_01", "X", random.uniform(-0.02, 0.04))


def pontos(obj, filtro=None):
    dg = bpy.context.evaluated_depsgraph_get()
    ev = obj.evaluated_get(dg)
    me = ev.to_mesh()
    r = [obj.matrix_world @ v.co for v in me.vertices]
    ev.to_mesh_clear()
    return r


def medidas(base, rig):
    """Centro dos olhos, topo da cabeça e meia largura nas têmporas (com pose aplicada)."""
    olhos = bpy.data.objects.get("olhos")
    pe = pontos(olhos) if olhos else []
    esq = [p for p in pe if p.x > 0]; dir_ = [p for p in pe if p.x < 0]
    def centro(ps):
        return sum(ps, Vector()) / len(ps)
    ce, cd = centro(esq), centro(dir_)
    frente_olho = min(p.y for p in pe)
    pc = pontos(base)
    zolho = (ce.z + cd.z) / 2
    topo = max(p.z for p in pc)
    cab = [p for p in pc if abs(p.z - zolho) < 0.012 and p.y > frente_olho and p.y < frente_olho + 0.11]
    meia = max(abs(p.x) for p in cab) if cab else 0.075
    queixo = min((p.z for p in pc if abs(p.x) < 0.01 and p.y < frente_olho + 0.03 and p.z > zolho - 0.2 and p.z < zolho - 0.05), default=zolho - 0.12)
    return dict(ce=ce, cd=cd, frente=frente_olho, zolho=zolho, topo=topo, meia=meia, queixo=queixo)


def mat(nome, cor, rug=0.5, metal=0.0, transm=0.0, emis=None, forca=0.0, alfa=1.0):
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    p = m.node_tree.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = (*rgb(cor), 1)
    p.inputs["Roughness"].default_value = rug
    p.inputs["Metallic"].default_value = metal
    p.inputs["Transmission Weight"].default_value = transm
    if emis:
        p.inputs["Emission Color"].default_value = (*rgb(emis), 1)
        p.inputs["Emission Strength"].default_value = forca
    if alfa < 1:
        p.inputs["Alpha"].default_value = alfa
    return m


def ligar(ob):
    bpy.context.scene.collection.objects.link(ob)
    return ob


def curva_obj(nome, pts, raio, fechada=False, mt=None):
    cu = bpy.data.curves.new(nome, "CURVE"); cu.dimensions = "3D"
    cu.bevel_depth = raio; cu.bevel_resolution = 3; cu.resolution_u = 16
    sp = cu.splines.new("NURBS"); sp.points.add(len(pts) - 1)
    for p, c in zip(sp.points, pts):
        p.co = (c.x, c.y, c.z, 1)
    sp.use_cyclic_u = fechada; sp.use_endpoint_u = not fechada; sp.order_u = 4 if len(pts) >= 4 else len(pts)
    ob = ligar(bpy.data.objects.new(nome, cu))
    if mt:
        cu.materials.append(mt)
    return ob


def oculos(md, o):
    ce, cd = md["ce"], md["cd"]
    esp = o.get("espessura", 1.0)
    mt = mat("armacao", o["cor"], rug=0.25 if not o.get("metal") else 0.2, metal=1.0 if o.get("metal") else 0.0)
    lente = mat("lente", "#ffffff", rug=0.02, transm=1.0)
    y = md["frente"] - 0.013
    larg = 0.026 if o["forma"] != "redonda" else 0.024
    alt = 0.019 if o["forma"] == "retangular" else 0.022
    r = 0.0011 * esp + 0.0006
    for c in (ce, cd):
        pts = []
        for i in range(24):
            a = 2 * math.pi * i / 24
            if o["forma"] == "retangular":
                x = math.copysign(abs(math.cos(a)) ** 0.55, math.cos(a)); z = math.copysign(abs(math.sin(a)) ** 0.55, math.sin(a))
            else:
                x, z = math.cos(a), math.sin(a)
            pts.append(Vector((c.x + x * larg / 2, y - 0.002 * (1 - abs(x)) * 0, c.z - 0.002 + z * alt / 2)))
        curva_obj("aro", pts, r, fechada=True, mt=mt)
        bm = bmesh.new()
        bmesh.ops.create_circle(bm, cap_ends=True, segments=32, radius=1.0)
        me = bpy.data.meshes.new("lente"); bm.to_mesh(me); bm.free()
        le = ligar(bpy.data.objects.new("lente", me))
        le.scale = (larg / 2, alt / 2, 1)
        le.rotation_euler = (math.pi / 2, 0, 0)
        le.location = (c.x, y, c.z - 0.002)
        me.materials.append(lente)
    # ponte e hastes
    ie = Vector((ce.x - larg / 2, y, ce.z + 0.002)); idr = Vector((cd.x + larg / 2, y, cd.z + 0.002))
    curva_obj("ponte", [ie, Vector((0, y - 0.002, ce.z + 0.005)), idr], r * 0.9, mt=mt)
    for c, s in ((ce, 1), (cd, -1)):
        x0 = c.x + s * larg / 2
        xm = s * min(md["meia"] * 0.9, abs(x0) + 0.02)
        curva_obj("haste", [Vector((x0, y, c.z + 0.004)), Vector((x0 + s * 0.006, y + 0.012, c.z + 0.004)), Vector((xm, y + 0.06, c.z + 0.0)), Vector((xm * 0.98, y + 0.095, c.z - 0.012))], r * 0.85, mt=mt)


def bone(md, cor, cabelo_obj, base):
    """Boné: cúpula sobre o crânio e aba à frente."""
    ref = pontos(cabelo_obj) if cabelo_obj else pontos(base)
    topo = max(p.z for p in ref)
    zb = md["zolho"] + 0.035
    acima = [p for p in ref if p.z > zb]
    xs = [p.x for p in acima]; ys = [p.y for p in acima]
    cx, cy = (max(xs) + min(xs)) / 2, (max(ys) + min(ys)) / 2
    rx, ry, rz = (max(xs) - min(xs)) / 2 + 0.006, (max(ys) - min(ys)) / 2 + 0.006, topo - zb + 0.008
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=24, radius=1.0)
    for v in bm.verts:
        v.co.z = max(v.co.z, -0.02)
    me = bpy.data.meshes.new("bone"); bm.to_mesh(me); bm.free()
    ob = ligar(bpy.data.objects.new("bone", me))
    ob.scale = (rx, ry, rz); ob.location = (cx, cy, zb)
    for f in me.polygons:
        f.use_smooth = True
    m = mat("bone", cor, rug=0.8)
    me.materials.append(m)
    # aba: meia elipse para a frente, levemente curvada para baixo
    bm = bmesh.new()
    n = 20
    vs = []
    for i in range(n + 1):
        a = math.pi * i / n
        x = math.cos(a) * rx * 0.92
        yb = -math.sin(a) * ry * 0.85
        ext = -math.sin(a) * (ry * 0.85 + 0.075)
        vs.append((bm.verts.new((cx + x, cy + yb, zb + 0.004)), bm.verts.new((cx + x * 0.95, cy + ext, zb - 0.006 - 0.012 * (abs(math.cos(a)))))))
    for i in range(n):
        bm.faces.new((vs[i][0], vs[i + 1][0], vs[i + 1][1], vs[i][1]))
    me2 = bpy.data.meshes.new("aba"); bm.to_mesh(me2); bm.free()
    aba = ligar(bpy.data.objects.new("aba", me2))
    sol = aba.modifiers.new("esp", "SOLIDIFY"); sol.thickness = 0.005
    me2.materials.append(m)
    # botão no topo
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=12, v_segments=8, radius=0.006)
    me3 = bpy.data.meshes.new("botao"); bm.to_mesh(me3); bm.free()
    bt = ligar(bpy.data.objects.new("botao", me3)); bt.location = (cx, cy, zb + rz - 0.002); me3.materials.append(m)


def pescoco(base, rig):
    pb = rig.pose.bones.get("neck_01")
    p0 = rig.matrix_world @ pb.head
    pc = pontos(base)
    anel = [p for p in pc if abs(p.z - p0.z) < 0.01 and abs(p.x - p0.x) < 0.09 and abs(p.y - p0.y) < 0.09]
    r = max(((p.x - p0.x) ** 2 + (p.y - p0.y) ** 2) ** 0.5 for p in anel) if anel else 0.06
    return p0, min(r, 0.075)


def roupa_ref():
    return [o for o in bpy.data.objects if o.type == "MESH" and o.name.startswith("roupa_")]


def toro(nome, centro, R, r, esc=(1, 1, 1), mt=None, rot=(0, 0, 0)):
    bm = bmesh.new()
    bmesh.ops.create_circle(bm, segments=1, radius=0.0)
    bm.free()
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=64, minor_segments=20, location=centro, rotation=rot)
    ob = bpy.context.active_object
    ob.name = nome
    ob.scale = esc
    for f in ob.data.polygons:
        f.use_smooth = True
    if mt:
        ob.data.materials.append(mt)
    return ob


def capuz(base, rig, cor):
    p0, r = pescoco(base, rig)
    m = mat("capuz", cor, rug=0.9)
    z = p0.z - 0.035
    toro("capuz", (p0.x, p0.y + 0.035, z), r + 0.045, 0.032, esc=(1.12, 1.0, 0.75), mt=m)
    # bolo do capuz caído nas costas
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.07, location=(p0.x, p0.y + 0.11, z - 0.03))
    ob = bpy.context.active_object; ob.scale = (1.3, 0.55, 0.9); ob.data.materials.append(m)
    for f in ob.data.polygons:
        f.use_smooth = True
    # cordões
    cord = mat("cordao", "#e8e4dc", rug=0.7)
    for s in (1, -1):
        x = p0.x + s * 0.03
        curva_obj("cordao", [Vector((x, p0.y - r - 0.01, z + 0.005)), Vector((x + s * 0.004, p0.y - r - 0.03, z - 0.05)), Vector((x + s * 0.006, p0.y - r - 0.035, z - 0.12))], 0.0025, mt=cord)


def headset(base, rig, cor):
    p0, r = pescoco(base, rig)
    m = mat("headset", cor, rug=0.35)
    almof = mat("almofada", "#2a2a2e", rug=0.9)
    z = p0.z - 0.045
    # arco atrás do pescoço
    pts = []
    for i in range(13):
        a = math.pi * (0.05 + 0.9 * i / 12)
        pts.append(Vector((p0.x + math.cos(a) * (r + 0.05), p0.y + math.sin(a) * (r + 0.045) + 0.01, z + 0.02 * math.sin(a))))
    curva_obj("arco", pts, 0.008, mt=m)
    for s in (1, -1):
        c = Vector((p0.x + s * (r + 0.048), p0.y - 0.01, z - 0.005))
        bpy.ops.mesh.primitive_cylinder_add(radius=0.042, depth=0.026, vertices=48, location=c, rotation=(0, math.pi / 2, 0))
        cp = bpy.context.active_object; cp.data.materials.append(m)
        bv = cp.modifiers.new("bv", "BEVEL"); bv.width = 0.006; bv.segments = 4
        bpy.ops.mesh.primitive_torus_add(major_radius=0.034, minor_radius=0.011, location=(c.x - s * 0.016, c.y, c.z), rotation=(0, math.pi / 2, 0))
        al = bpy.context.active_object; al.data.materials.append(almof)
        for o in (cp, al):
            for f in o.data.polygons:
                f.use_smooth = True


def cracha(base, rig, cor):
    p0, r = pescoco(base, rig)
    fita = mat("fita", cor, rug=0.6)
    pc = [p for o in roupa_ref() for p in pontos(o)]
    def frente(x, z):
        c = [p.y for p in pc if abs(p.x - x) < 0.015 and abs(p.z - z) < 0.015]
        return (min(c) if c else p0.y - r) - 0.006
    zc = p0.z - 0.16
    for s in (1, -1):
        pts = []
        for i in range(7):
            t = i / 6
            x = p0.x + s * (r + 0.01) * (1 - t) + s * 0.012 * t
            z = (p0.z - 0.03) * (1 - t) + zc * t
            pts.append(Vector((x, frente(x, z) if t > 0.15 else p0.y - r * 0.4 + (p0.y - r - (p0.y - r * 0.4)) * t / 0.15, z)))
        curva_obj("fita", pts, 0.0035, mt=fita)
    y = frente(p0.x, zc - 0.045) - 0.004
    bpy.ops.mesh.primitive_cube_add(size=1, location=(p0.x, y, zc - 0.045))
    cartao = bpy.context.active_object
    cartao.scale = (0.055, 0.003, 0.085)
    branco = mat("cartao", "#f5f5f2", rug=0.3)
    cartao.data.materials.append(branco)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(p0.x, y - 0.0016, zc - 0.022))
    faixa = bpy.context.active_object; faixa.scale = (0.055, 0.0005, 0.018); faixa.data.materials.append(fita)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(p0.x - 0.012, y - 0.0016, zc - 0.06))
    foto = bpy.context.active_object; foto.scale = (0.018, 0.0005, 0.022); foto.data.materials.append(mat("foto", "#8a99a8", rug=0.4))


def emblema(base, rig, cor):
    p0, r = pescoco(base, rig)
    pc = [p for o in roupa_ref() for p in pontos(o)]
    x, z = p0.x + 0.075, p0.z - 0.13
    c = [p.y for p in pc if abs(p.x - x) < 0.012 and abs(p.z - z) < 0.012]
    y = (min(c) if c else p0.y - r - 0.03) - 0.0015
    bpy.ops.mesh.primitive_cylinder_add(radius=0.014, depth=0.001, vertices=6, location=(x, y, z), rotation=(math.pi / 2, 0, 0))
    ob = bpy.context.active_object; ob.data.materials.append(mat("emblema", cor, rug=0.5))


# ------------------------------------------------------------------ pelos curtos (barba rala, bigode) como casca pintada sobre a pele

def suave(t):
    t = max(0.0, min(1.0, t))
    return t * t * (3 - 2 * t)


def casca(base, nome, filtro, cor, escala, limiar, afasta=0.0006, opac=1.0):
    """Copia a pele do rosto (já deformada) só onde filtro(p) > 0, afasta um fio e pinta pelos com ruído e transparência."""
    sd = base.modifiers.get("liso")
    desligados = [m for m in base.modifiers if m.type in ("MASK", "SUBSURF") and m.show_viewport]
    for m in desligados:
        m.show_viewport = False
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(base.evaluated_get(dg))
    for m in desligados:
        m.show_viewport = True
    me.transform(base.matrix_world)
    lab = base.vertex_groups.get("lips")
    labios = {v.index for v in base.data.vertices if lab and any(x.group == lab.index and x.weight > 0.2 for x in v.groups)}
    bm = bmesh.new(); bm.from_mesh(me)
    bm.verts.ensure_lookup_table()
    bm.normal_update()
    pesos = {}
    for v in bm.verts:
        w = 0.0 if v.index in labios else filtro(v.co)
        if w > 0.001:
            pesos[v.index] = w
    apagar = [v for v in bm.verts if v.index not in pesos]
    camada = bm.verts.layers.float.new("peso")
    for v in bm.verts:
        if v.index in pesos:
            v[camada] = pesos[v.index]
    for v in bm.verts:
        if v.index in pesos:
            v.co += v.normal * afasta
    faces = [f for f in bm.faces if not all(v.index in pesos for v in f.verts)]
    bmesh.ops.delete(bm, geom=faces, context="FACES_ONLY")
    soltos = [v for v in bm.verts if not v.link_faces]
    bmesh.ops.delete(bm, geom=soltos, context="VERTS")
    bm.to_mesh(me); bm.free()
    # peso vira atributo de vértice para o material
    at = me.attributes.new("peso", "FLOAT", "POINT")
    bm = bmesh.new(); bm.from_mesh(me); camada = bm.verts.layers.float.get("peso")
    vals = [v[camada] for v in bm.verts]; bm.free()
    at.data.foreach_set("value", vals)
    for f in me.polygons:
        f.use_smooth = True
    ob = ligar(bpy.data.objects.new(nome, me))
    print("casca", nome, len(me.vertices))
    m = bpy.data.materials.new(nome + "_mat"); m.use_nodes = True
    nt = m.node_tree; p = nt.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = (*rgb(cor), 1)
    p.inputs["Roughness"].default_value = 0.7
    co = nt.nodes.new("ShaderNodeTexCoord")
    vo = nt.nodes.new("ShaderNodeTexVoronoi"); vo.inputs["Scale"].default_value = escala; vo.inputs["Randomness"].default_value = 1.0
    vo.feature = "F1"
    nt.links.new(co.outputs["Object"], vo.inputs["Vector"])
    ru = nt.nodes.new("ShaderNodeTexNoise"); ru.inputs["Scale"].default_value = escala * 0.15
    nt.links.new(co.outputs["Object"], ru.inputs["Vector"])
    attr = nt.nodes.new("ShaderNodeAttribute"); attr.attribute_name = "peso"
    # ponto de pelo: perto do centro da célula; o peso alarga o ponto
    lim = nt.nodes.new("ShaderNodeMath"); lim.operation = "MULTIPLY"
    nt.links.new(attr.outputs["Fac"], lim.inputs[0]); lim.inputs[1].default_value = limiar
    menos = nt.nodes.new("ShaderNodeMath"); menos.operation = "LESS_THAN"
    nt.links.new(vo.outputs["Distance"], menos.inputs[0]); nt.links.new(lim.outputs[0], menos.inputs[1])
    vez = nt.nodes.new("ShaderNodeMath"); vez.operation = "MULTIPLY"
    nt.links.new(menos.outputs[0], vez.inputs[0]); nt.links.new(attr.outputs["Fac"], vez.inputs[1])
    som = nt.nodes.new("ShaderNodeMath"); som.operation = "MULTIPLY_ADD"
    # sombra difusa leve por baixo dos pontos (pele escurecida onde nasce barba)
    nt.links.new(attr.outputs["Fac"], som.inputs[0]); som.inputs[1].default_value = 0.18 * opac
    nt.links.new(vez.outputs[0], som.inputs[2])
    fim = nt.nodes.new("ShaderNodeMath"); fim.operation = "MINIMUM"; fim.inputs[1].default_value = opac
    nt.links.new(som.outputs[0], fim.inputs[0])
    nt.links.new(fim.outputs[0], p.inputs["Alpha"])
    me.materials.append(m)
    ob.visible_shadow = False
    return ob


def barba(base, md, b):
    zo, fr, zq, meia = md["zolho"], md["frente"], md["queixo"], md["meia"]
    def f(p):
        if p.y > fr + 0.085 or p.z > zo - 0.04 or p.z < zq - 0.045:
            return 0
        lado = abs(p.x) / meia
        if lado > 0.97:
            return 0
        w = suave((zo - 0.04 - p.z) / 0.02)
        # costeleta fina perto da orelha, falha nas bochechas altas
        if lado > 0.75:
            w *= suave((fr + 0.085 - p.y) / 0.02)
        # pescoço: some aos poucos abaixo do queixo
        if p.z < zq:
            w *= suave((p.z - (zq - 0.045)) / 0.03)
        # buraco ao redor da boca? não: barba rala cobre o bigode também, mais fraca
        if abs(p.x) < 0.025 and p.z > zo - 0.065:
            w *= 0.0 if p.z > zo - 0.058 else 0.7
        return w * b.get("dens", 0.7)
    casca(base, "barba", f, b["cor"], escala=b.get("escala", 2600), limiar=0.42, afasta=0.0005, opac=0.95)


def bigode(base, md, cor):
    zo, fr = md["zolho"], md["frente"]
    def f(p):
        if p.y > fr + 0.03 or abs(p.x) > 0.034:
            return 0
        if not (zo - 0.088 < p.z < zo - 0.06):
            return 0
        return suave((0.034 - abs(p.x)) / 0.01) * suave((zo - 0.06 - p.z) / 0.004)
    casca(base, "bigode", f, cor, escala=1800, limiar=0.95, afasta=0.0012, opac=1.0)


# ------------------------------------------------------------------ cenário, luz e câmera

def fundo(s, md):
    fd = s["fundo"]
    tipo = fd["tipo"]
    cor = fd["cor"]
    luz = fd.get("luzes", "#ffffff")
    rnd = random.Random(s["id"] + tipo)
    alvo = Vector((0, md["frente"], md["zolho"]))
    # parede atrás
    dist = {"liso": 0.9, "parede": 1.1}.get(tipo, 2.6)
    bpy.ops.mesh.primitive_plane_add(size=8, location=(0, alvo.y + dist, alvo.z), rotation=(math.pi / 2, 0, 0))
    parede = bpy.context.active_object
    pm = bpy.data.materials.new("parede"); pm.use_nodes = True
    nt = pm.node_tree; p = nt.nodes["Principled BSDF"]
    co = nt.nodes.new("ShaderNodeTexCoord")
    ru = nt.nodes.new("ShaderNodeTexNoise"); ru.inputs["Scale"].default_value = 3.0; ru.inputs["Detail"].default_value = 3
    nt.links.new(co.outputs["Object"], ru.inputs["Vector"])
    mix = nt.nodes.new("ShaderNodeMix"); mix.data_type = "RGBA"
    c = rgb(cor)
    mix.inputs[6].default_value = (c[0] * 0.8, c[1] * 0.8, c[2] * 0.8, 1); mix.inputs[7].default_value = (*c, 1)
    nt.links.new(ru.outputs["Fac"], mix.inputs[0]); nt.links.new(mix.outputs[2], p.inputs["Base Color"])
    p.inputs["Roughness"].default_value = 0.9
    parede.data.materials.append(pm)
    zc = alvo.z
    yb = alvo.y + dist - 0.05

    def caixa(loc, esc, corx, emis=None, forca=0.0):
        bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
        ob = bpy.context.active_object; ob.scale = esc
        ob.data.materials.append(mat("obj", corx, rug=0.6, emis=emis, forca=forca))
        return ob

    def bola(loc, r, corx, forca):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=16, ring_count=8)
        ob = bpy.context.active_object
        ob.data.materials.append(mat("bokeh", corx, emis=corx, forca=forca))
        ob.visible_shadow = False
        return ob

    if tipo in ("escritorio", "redacao", "loja"):
        # janelas claras, divisórias e plantas fora de foco
        for i in range(3):
            x = -1.6 + i * 1.3 + rnd.uniform(-0.2, 0.2)
            caixa((x, yb - 0.02, zc + 0.25), (0.8, 0.02, 1.2), "#ffffff", emis=luz, forca=2.2 if tipo != "loja" else 1.2)
        for i in range(4):
            caixa((rnd.uniform(-1.5, 1.5), yb - rnd.uniform(0.3, 1.0), zc - rnd.uniform(0.35, 0.6)), (rnd.uniform(0.3, 0.7), 0.4, rnd.uniform(0.3, 0.6)), rnd.choice(["#6b6f75", "#3c4048", "#a59d90"]))
        for i in range(2):
            bpy.ops.mesh.primitive_ico_sphere_add(radius=0.28, location=(rnd.choice([-1, 1]) * rnd.uniform(0.7, 1.3), yb - 0.6, zc - 0.1))
            pl = bpy.context.active_object; pl.data.materials.append(mat("planta", "#3f6b3a", rug=0.8))
        if tipo == "loja":
            for i in range(6):
                caixa((-1.8 + i * 0.7, yb - 0.4, zc + rnd.uniform(-0.3, 0.3)), (0.5, 0.3, 0.2), rnd.choice(["#e2571e", "#f2c14e", "#3b7dd8", "#ffffff"]))
            for i in range(8):
                bola((rnd.uniform(-2, 2), yb - 0.3, zc + 0.8 + rnd.uniform(-0.1, 0.1)), 0.04, luz, 25)
    elif tipo == "palco":
        for i in range(14):
            bola((rnd.uniform(-2.2, 2.2), yb - rnd.uniform(0.0, 0.4), zc + rnd.uniform(-0.6, 0.9)), rnd.uniform(0.015, 0.03), rnd.choice([luz, "#ffffff", "#8fd0ff"]), 30)
        caixa((0, yb - 0.05, zc + 0.3), (3.5, 0.02, 0.9), "#0a1220", emis="#0f2a55", forca=0.6)
    elif tipo in ("rua", "quintal"):
        verde = "#4f7a3f" if tipo == "rua" else "#5f8a45"
        for i in range(10):
            bpy.ops.mesh.primitive_ico_sphere_add(radius=rnd.uniform(0.3, 0.7), location=(rnd.uniform(-2.5, 2.5), yb - rnd.uniform(0, 1.2), zc + rnd.uniform(-0.2, 1.0)))
            pl = bpy.context.active_object; pl.data.materials.append(mat("copa", rnd.choice([verde, "#3d6531", "#6f9a50"]), rug=0.9))
        for i in range(18 if tipo == "rua" else 8):
            bola((rnd.uniform(-2.5, 2.5), yb - rnd.uniform(0, 1.5), zc + rnd.uniform(-0.5, 0.8)), rnd.uniform(0.02, 0.05), luz, 18)
        if tipo == "rua":
            caixa((0.8, yb - 0.2, zc - 0.2), (1.6, 0.2, 2.0), "#c9b79a")
    elif tipo == "gamer":
        l2 = fd.get("luzes2", luz)
        caixa((0, yb - 0.02, zc + 0.55), (4, 0.03, 0.035), luz, emis=luz, forca=18)
        caixa((0, yb - 0.02, zc - 0.45), (4, 0.03, 0.035), l2, emis=l2, forca=14)
        caixa((rnd.choice([-0.9, 0.9]), yb - 0.5, zc - 0.25), (0.9, 0.04, 0.5), "#0b0b10", emis=l2, forca=0.8)
        for i in range(6):
            bola((rnd.uniform(-2, 2), yb - rnd.uniform(0.2, 1.0), zc + rnd.uniform(-0.6, 0.7)), rnd.uniform(0.02, 0.04), rnd.choice([luz, l2]), 25)
        for i in range(4):
            caixa((rnd.uniform(-1.8, 1.8), yb - 0.15, zc + rnd.uniform(0.0, 0.4)), (0.15, 0.1, 0.22), rnd.choice(["#ffd400", "#ff4d4d", "#4dd2ff"]))
    elif tipo == "quarto":
        caixa((-0.9, yb - 0.4, zc + 0.1), (0.7, 0.02, 0.9), "#d8dde6")
        caixa((1.0, yb - 0.02, zc + 0.3), (0.6, 0.02, 0.8), "#ffffff", emis=luz, forca=1.5)
        for i in range(5):
            bola((rnd.uniform(-2, 2), yb - 0.3, zc + rnd.uniform(-0.3, 0.6)), 0.03, rnd.choice([luz, "#ffd0a0"]), 15)
    elif tipo in ("sala", "cozinha", "estante"):
        for i in range(5):
            caixa((-2 + i * 0.9 + rnd.uniform(-0.1, 0.1), yb - 0.15, zc + rnd.uniform(-0.3, 0.5)), (0.5, 0.25, rnd.uniform(0.2, 0.5)), rnd.choice(["#7a5a3a", "#c7a27a", "#e9dfcf", "#5d7a8a", "#a35a4a"]))
        caixa((1.2, yb - 0.02, zc + 0.35), (0.7, 0.02, 0.9), "#ffffff", emis=luz, forca=1.8)
        for i in range(5):
            bola((rnd.uniform(-2, 2), yb - rnd.uniform(0.2, 0.9), zc + rnd.uniform(-0.2, 0.8)), 0.035, luz, 14)
        if tipo == "cozinha":
            for i in range(3):
                bpy.ops.mesh.primitive_cylinder_add(radius=0.18, depth=0.12, location=(-1.2 + i * 1.1, yb - 0.6, zc - 0.35))
                ob = bpy.context.active_object; ob.data.materials.append(mat("bolo", rnd.choice(["#f7c6d0", "#8b5a3c", "#fff3e0"]), rug=0.5))
    # mundo: luz ambiente na cor do fundo
    w = bpy.data.worlds.new("mundo"); bpy.context.scene.world = w
    w.use_nodes = True
    bgn = w.node_tree.nodes["Background"]
    bgn.inputs[0].default_value = (*[x * 0.6 + 0.15 for x in c], 1)
    bgn.inputs[1].default_value = 0.35


def luzes(s, md):
    alvo = Vector((0, md["frente"] + 0.05, md["zolho"] - 0.03))
    def area(nome, pos, energia, tam, cor=(1, 1, 1)):
        ld = bpy.data.lights.new(nome, "AREA"); ld.energy = energia; ld.size = tam; ld.color = cor
        ld.shape = "DISK"
        ob = ligar(bpy.data.objects.new(nome, ld)); ob.location = pos
        d = alvo - Vector(pos)
        ob.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
        return ob
    lado = 1 if s.get("giro", 0) >= 0 else -1
    area("chave", (alvo.x - 1.1 * lado, alvo.y - 0.9, alvo.z + 0.6), 120, 1.2, (1.0, 0.97, 0.92))
    area("preenche", (alvo.x + 1.1 * lado, alvo.y - 0.9, alvo.z + 0.1), 18, 1.6, (0.92, 0.95, 1.0))
    area("contorno", (alvo.x + 0.6 * lado, alvo.y + 0.9, alvo.z + 0.6), 55, 0.8, (1.0, 0.95, 0.88))
    area("baixo", (alvo.x, alvo.y - 0.8, alvo.z - 0.6), 10, 1.5)


def camera(s, md):
    topo = md["topo"]
    H = 0.40 + max(0, topo - md["zolho"] - 0.13) * 0.6
    cz = topo + 0.035 - H / 2
    giro = math.radians(s.get("giro", 0))
    alvo = Vector((0, md["frente"] + 0.06, cz))
    foco = Vector(((md["ce"].x + md["cd"].x) / 2, md["frente"], md["zolho"]))
    lente = 85
    fov = 2 * math.atan(18 / lente)
    d = (H / 2) / math.tan(fov / 2)
    pos = alvo + Vector((math.sin(giro) * d, -math.cos(giro) * d, 0.04))
    cd = bpy.data.cameras.new("cam"); cd.lens = lente; cd.sensor_width = 36; cd.sensor_fit = "VERTICAL"; cd.sensor_height = 36
    cd.dof.use_dof = True; cd.dof.aperture_fstop = 2.0
    cam = ligar(bpy.data.objects.new("cam", cd))
    cam.location = pos
    cam.rotation_euler = (alvo - pos).to_track_quat("-Z", "Y").to_euler()
    cd.dof.focus_distance = (foco - pos).length
    bpy.context.scene.camera = cam


def render(s, base):
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = AMOSTRAS
    sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 8
    sc.cycles.transparent_max_bounces = 64
    sc.cycles.blur_glossy = 1.0
    sc.render.resolution_x = sc.render.resolution_y = 512
    sc.render.resolution_percentage = 100
    sc.render.film_transparent = False
    sc.view_settings.view_transform = "AgX"
    sc.view_settings.look = "AgX - Medium High Contrast" if "AgX - Medium High Contrast" in [l for l in ("AgX - Medium High Contrast",)] else "None"
    try:
        sc.view_settings.look = "AgX - Base Contrast"
    except Exception:
        pass
    sc.render.threads_mode = "AUTO"
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGB"
    sc.render.filepath = os.path.join(SAIDA, s["id"] + ".png")
    bpy.ops.render.render(write_still=True)


# ------------------------------------------------------------------ principal

for s in SPECS:
    if SO and s["id"] not in SO:
        continue
    limpar()
    base, rig = criar(s)
    pose(rig, s)
    md = medidas(base, rig)
    print("medidas", s["id"], {k: (tuple(round(x, 3) for x in v) if hasattr(v, "x") else round(v, 3)) for k, v in md.items()})
    if s.get("oculos"):
        oculos(md, s["oculos"])
    if s.get("bone"):
        bone(md, s["bone"], bpy.data.objects.get("cabelo"), base)
    if s.get("capuz"):
        capuz(base, rig, s["roupa"][0][2][0])
    if s.get("headset"):
        headset(base, rig, s["headset"])
    if s.get("cracha"):
        cracha(base, rig, s["cracha"])
    if s.get("emblema"):
        emblema(base, rig, s["emblema"])
    if s.get("barba"):
        barba(base, md, s["barba"])
    if s.get("bigode"):
        bigode(base, md, s["bigode"])
    fundo(s, md)
    luzes(s, md)
    camera(s, md)
    render(s, base)
    print("ok", s["id"])
