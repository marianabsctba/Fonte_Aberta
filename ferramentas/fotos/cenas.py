# Cenas fotográficas do Fonte Aberta. Cada cena monta o ambiente, a câmera de celular e renderiza um PNG em saida/.
# Uso (na besafe2): /opt/blender-4.2/blender -b --factory-startup -P cenas.py -- nome1 nome2 ...
# Variáveis: AMOSTRAS (padrão 128), ESCALA (% da resolução, padrão 100), THREADS.
import sys, os, math, random, traceback
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from props import *
from veiculos import *

import cenas_gente, cenas_gente2, cenas_gente3  # registra as cenas com pessoas


# ================================================================== quarto do Thiago (setup, caneca, story)

def quarto_thiago(tela_esq="ide", tela_dir="discordia_zoom", luz_quarto=0.0, adesivo_polvo=True, forca_tela=2.2):
    mundo_cor("#05050a", 0.02)
    chao(m=mat_pbr("piso", "laminate_floor_02", escala=0.5, proj="FLAT", tinta="#8a7a6a"), tam=8)
    parede((0, 0.55, 1.4), 4, 2.8, m=mat_pbr("parede_q", "painted_plaster_wall", escala=1.2, tinta="#5c6170", nor=0.5))
    parede((-1.3, -0.5, 1.4), 3, 2.8, rot_z=math.pi / 2, m=mat_pbr("parede_q2", "painted_plaster_wall", escala=1.2, tinta="#5c6170", nor=0.5))
    mesa(1.4, 0.7, 0.75, m=mat_pbr("tampo", "oak_veneer_01", escala=1.0, tinta="#3a3a3a", rug_mult=0.8))
    mousepad((-0.05, -0.13, 0.75), (0.95, 0.36))
    esq = monitor(tex(tela_esq), (-0.33, 0.14, 0.75), giro=10, forca=forca_tela, nome="mon_esq")
    dir_ = monitor(tex(tela_dir), (0.33, 0.14, 0.75), giro=-10, forca=forca_tela, nome="mon_dir")
    if adesivo_polvo:
        # canto inferior direito da moldura do monitor da esquerda, tentáculos abraçando a borda
        r = esq["raiz"]
        z_queixo = esq["z_tela0"] - 0.011
        ad = adesivo(tex("polvo"), 0.10, (esq["W"] / 2 - 0.03, -0.0118, z_queixo + 0.004), r, nome="polvo")
        ad.location.z -= 0.0
    teclado((-0.21, -0.07, 0.752), giro=0)
    mouse((0.28, -0.14, 0.752), giro=-5)
    # fita de LED roxa atrás dos monitores (lavando a parede)
    fita_led((-0.75, 0.53, 1.02), (0.75, 0.53, 1.02), "#8a3cff", forca=30)
    luz("AREA", (0, 0.45, 1.05), (0, 0.6, 1.4), energia=18, tam=1.4, cor="#8a3cff", forma="RECTANGLE", tam_y=0.1)
    # luz das telas no ambiente
    for info, s in ((esq, -1), (dir_, 1)):
        luz("AREA", (s * 0.33, 0.1, info["zc"]), (s * 0.2, -0.8, 0.9), energia=6 * forca_tela, tam=0.55, cor="#bcd0ff", forma="RECTANGLE", tam_y=0.3)
    if luz_quarto:
        luz("POINT", (1.0, -1.2, 2.4), energia=luz_quarto, cor="#ffcf99", sombra_macia=0.3)
    return esq, dir_


@cena("IMG_20261030_224512.jpg")
def setup_thiago():
    limpar()
    esq, dir_ = quarto_thiago(luz_quarto=25)
    caneca((0.46, -0.06, 0.752), tex("caneca_cafe"), olhar=(0.25, -1.05, 1.25), nome="caneca")
    gancho((0.69, -0.15, 0.73))
    fone((0.69, -0.225, 0.755), giro=90)
    camera((0.26, -1.02, 1.27), (0.14, 0.1, 0.98), lente=26, fstop=6.0, foco=(0.0, 0.12, 1.0))
    render("IMG_20261030_224512.jpg", 1080, 1080, exposicao=0.3)


@cena("IMG_20260603_010922.jpg")
def caneca_teclado():
    limpar()
    quarto_thiago(tela_esq="ide", tela_dir="ide", adesivo_polvo=False, forca_tela=1.6)
    caneca((0.36, -0.12, 0.752), tex("caneca_cafe"), olhar=(0.1, -0.55, 0.88), nome="caneca")
    luz("POINT", (0.7, -0.6, 1.2), energia=6, cor="#ffb070", sombra_macia=0.2)
    camera((0.12, -0.52, 0.86), (0.3, -0.08, 0.80), lente=26, fstop=1.8, foco=(0.36, -0.12, 0.80))
    render("IMG_20260603_010922.jpg", 1080, 1080, exposicao=0.5)


@cena("story_20261127_042011.jpg")
def story_madrugada():
    limpar()
    quarto_thiago(tela_esq="ide", tela_dir="terminal_0419", adesivo_polvo=False, forca_tela=1.8)
    caneca((0.55, -0.16, 0.752), tex("caneca_cafe"), olhar=(0.42, -0.42, 1.02), nome="caneca")
    camera((0.42, -0.42, 1.02), (0.52, 0.1, 0.9), lente=26, fstop=8.0, rolo=-9, foco=(0.55, 0.08, 0.9))
    render("story_20261127_042011.jpg", 1080, 1920, exposicao=0.2)


# ================================================================== portas e corredores

@cena("story_20261128_230655.jpg")
def corredor_polvo():
    limpar()
    mundo_cor("#020203", 0.0)
    chao(m=mat_pbr("piso_c", "laminate_floor_02", escala=0.55, proj="FLAT", rug_mult=0.6), tam=10)
    mp = mat_pbr("parede_c", "painted_plaster_wall", escala=1.3, tinta="#cfc9bf", nor=0.3)
    parede((-0.6, 0.0, 1.35), 6, 2.7, rot_z=math.pi / 2, m=mp)
    parede((0.6, 0.0, 1.35), 6, 2.7, rot_z=math.pi / 2, m=mp)
    plano("teto", 1.2, 6, (0, 0, 2.7), (math.pi / 2, 0, 0), mat("teto", "#e8e6e0", rug=0.9))
    parede_com_vao(1.6, 0.0, 0.84, 2.12, larg_total=1.2, m=mp)
    raiz, dob = porta((0, 1.6, 0), abertura=-14, nome="porta_q")
    # quarto além da porta: luz azul de monitor
    parede((0, 4.2, 1.35), 4, 2.7, m=mat("parede_quarto", "#4a5060", rug=0.9))
    tela = plano("tela_quarto", 0.6, 0.34, (0.35, 3.3, 1.05), (0, 0, math.radians(-20)), mat("tela_az", "#9bc4ff", emis="#7fb0ff", forca=6))
    luz("AREA", (0.3, 3.2, 1.1), (0.0, 1.6, 1.0), energia=60, tam=0.6, cor="#5d8cff", forma="RECTANGLE", tam_y=0.35)
    luz("POINT", (0.3, 3.0, 1.0), energia=8, cor="#6f9bff", sombra_macia=0.05)
    # resto de luz no corredor (porta de outro cômodo, bem fraca)
    luz("AREA", (0, -2.6, 2.6), (0, 1.5, 1.2), energia=14, tam=1.0, cor="#ffd9a8")
    camera((0.12, -1.6, 1.52), (0.08, 1.6, 1.2), lente=26, fstop=2.8, rolo=4, foco=(0.0, 1.6, 1.4))
    render("story_20261128_230655.jpg", 1080, 1920, exposicao=1.4)


# ================================================================== celular (Zé Celulares)

@cena("IMG_20250918_152044.jpg")
def ze_celulares():
    limpar()
    hdri("phone_shop", forca=0.9, rot=math.radians(40))
    bancada(1.6, 0.6, 0.95, textura="wood_table_001", escala=1.3, loc=(0, 0.1, 0), frente_cor="#2f3540", tinta="#c9b49a")
    # parede do fundo com a placa e prateleiras
    parede((0, 1.45, 1.4), 5, 2.8, m=mat_pbr("parede_z", "white_stucco", escala=1.0, tinta="#e9e6df", nor=0.3))
    placa = plano_img("placa", tex("zecel_placa"), 1.75, (0.05, 1.43, 1.92), (0, 0, 0), rug=0.35, alfa=False)
    caixa("placa_moldura", (1.79, 0.02, 0.34), (0.05, 1.44, 1.92), mat("moldura", "#0d3b8c", rug=0.4), bevel=0.004)
    prat = mat_pbr("prat", "oak_veneer_01", escala=1.0)
    for zz in (1.15, 1.45):
        caixa("prateleira", (1.5, 0.22, 0.025), (0.05, 1.33, zz), prat, bevel=0.003)
        rnd = random.Random(int(zz * 100))
        x = -0.65
        while x < 0.7:
            wb = rnd.uniform(0.07, 0.11)
            caixa("caixinha", (wb, 0.16, rnd.uniform(0.14, 0.2)), (x, 1.33, zz + 0.09), mat("cx", rnd.choice(["#f4f4f4", "#1d1d1f", "#d9dee3", "#2a5caa"]), rug=0.35), bevel=0.002)
            x += wb + rnd.uniform(0.01, 0.04)
    celular_costas((0.0, 0.0, 0.951), giro=-18, cor="#86a9cf")
    luz("AREA", (0.5, -0.3, 1.9), (0, 0.1, 0.95), energia=35, tam=1.0, cor="#fff4e6")
    camera((0.04, -0.42, 1.2), (0.03, 0.6, 1.11), lente=24, fstop=4.0, foco=(0.0, 0.0, 0.96), shift=(0, -0.02))
    render("IMG_20250918_152044.jpg", 1080, 1080, exposicao=0.0)


# ================================================================== doces (potes, vitrine, natal, cuca)

@cena("IMG_20260814_151902.jpg")
def seis_potes():
    limpar()
    hdri("kiara_interior", forca=1.1, rot=math.radians(-60))
    bancada(3.0, 0.7, 0.92, textura="marble_01", escala=0.8, loc=(0, 0.25, 0), rug_mult=0.5, frente_cor="#f1efe9")
    M = mats_doces()
    rosa = mat("fita_rosa", "#f07aa6", rug=0.35, sss=0.1)
    for i in range(6):
        pote_vidro((-0.25 + i * 0.1, 0.0 + (i % 2) * 0.004, 0.92), camadas=camadas_ninho(M), morangos=2, fita=rosa, nome=f"pote{i}", seed=i)
    luz("AREA", (-1.0, 0.6, 1.6), (0, 0, 0.95), energia=180, tam=1.5, cor="#fff2e0")
    camera((0.12, -0.36, 1.04), (0.0, 0.03, 0.96), lente=26, fstop=2.8, foco=(0.0, 0.0, 0.97))
    render("IMG_20260814_151902.jpg", 1280, 960)


@cena("IMG_20260820_150201.jpg")
def doze_potes():
    limpar()
    hdri("kiara_interior", forca=1.2, rot=math.radians(30))
    branco = mat_ruido("quartzo_branco", "#f4f4f2", "#e7e7e4", escala=30, rug=0.15, coat=0.3)
    caixa("bancada_branca", (2.0, 0.8, 0.04), (0, 0.2, 0.9), branco, bevel=0.003)
    M = mats_doces()
    for r in range(3):
        for c in range(4):
            pote_vidro((-0.165 + c * 0.11, 0.02 + r * 0.1, 0.92), camadas=camadas_ninho(M), morangos=3, nome=f"pote{r}{c}", seed=10 + r * 4 + c)
    et = plano_img("etiqueta", tex("doces_jess"), 0.13, (-0.04, -0.082, 0.955), (math.radians(-14), 0, math.radians(4)), alfa=True, rug=0.7)
    caixa("apoio_etiqueta", (0.11, 0.03, 0.012), (-0.04, -0.07, 0.926), mat("apoio", "#c9a77a", rug=0.7), bevel=0.002)
    luz("AREA", (0.8, 0.7, 1.8), (0, 0.1, 0.95), energia=160, tam=1.6, cor="#fff6ea")
    camera((0.02, -0.4, 1.17), (-0.0, 0.06, 0.95), lente=26, fstop=4.5, foco=(-0.03, 0.0, 0.96))
    render("IMG_20260820_150201.jpg", 1080, 1080)


@cena("VID_20261127_150040.mp4")
def vitrine_bf():
    limpar()
    hdri("kiara_interior", forca=0.6, rot=math.radians(100))
    chao(m=mat_pbr("piso_v", "floor_tiles_06", escala=0.6, proj="FLAT"), tam=10)
    mp = mat_pbr("parede_v2", "painted_plaster_wall", escala=1.3, tinta="#efe8dc", nor=0.3)
    parede_com_vao(2.2, 0.55, 0.84, 2.12, larg_total=5, m=mp)
    porta((0.55, 2.2, 0), abertura=0, nome="porta_quarto")
    parede((-1.4, 1.0, 1.35), 4, 2.7, rot_z=math.pi / 2, m=mp)
    # vitrine: base de madeira e caixa de vidro com prateleira
    base_m = mat_pbr("vit_base", "oak_veneer_01", escala=1.0)
    caixa("vit_base", (0.9, 0.45, 0.85), (0, 0, 0.425), base_m, bevel=0.006)
    vidro = mat_vidro("vidro_v", ior=1.5)
    for (dx, dy, sx, sy) in ((0, -0.22, 0.9, 0.008), (0, 0.22, 0.9, 0.008), (-0.446, 0, 0.008, 0.45), (0.446, 0, 0.008, 0.45)):
        caixa("vit_vidro", (sx, sy, 0.38), (dx, dy, 0.85 + 0.19), vidro, bevel=0.001)
    caixa("vit_tampo", (0.9, 0.45, 0.008), (0, 0, 1.234), vidro, bevel=0.001)
    caixa("vit_prat", (0.88, 0.43, 0.006), (0, 0, 1.04), vidro, bevel=0.001)
    M = mats_doces()
    ouro = mat("forminha_ouro", "#c9a24a", rug=0.3, metal=0.8)
    branca = mat("forminha_branca", "#f4f1ea", rug=0.6)
    granul = mat_ruido("brig_choc", "#2b140a", "#4a2614", escala=900, rug=0.6, bump=0.6)
    beijinho = mat_ruido("beijinho", "#fbf7ee", "#efe4cc", escala=700, rug=0.7, bump=0.5)
    rnd = random.Random(5)
    for zz, tipo in ((0.856, granul), (1.044, beijinho)):
        for i in range(7):
            for j in range(4):
                brigadeiro((-0.36 + i * 0.12 + rnd.uniform(-0.005, 0.005), -0.15 + j * 0.095, zz), tipo if (i + j) % 3 else granul, ouro if (i + j) % 2 else branca, r=0.017, seed=i * 7 + j)
    # plaquinha de lousa sobre a vitrine
    mold = mat_pbr("moldura_lousa", "oak_veneer_01", escala=2.0, tinta="#b08860")
    lou = plano_img("lousa", tex("lousa_bf"), 0.28, (0.12, -0.02, 1.43), (math.radians(80), 0, math.radians(-8)), alfa=False, rug=0.9)
    fr = caixa("lousa_moldura", (0.30, 0.012, 0.228), (0.12, -0.012, 1.43), mold, bevel=0.003, rot=(math.radians(-10), 0, math.radians(-8)))
    lou.rotation_euler = fr.rotation_euler.copy(); lou.rotation_euler.x += math.radians(90) - math.radians(90)
    lou.rotation_euler = (math.radians(-10), 0, math.radians(-8))
    lou.location = (0.12 + 0.0, -0.012 - 0.0072, 1.43)
    pe = caixa("lousa_pe", (0.03, 0.12, 0.012), (0.12, 0.03, 1.244), mold, bevel=0.002)
    sol((50, 0, -40), energia=2.5, cor="#fff0dc", ang=4)
    luz("AREA", (-1.0, -1.5, 2.2), (0, 0, 1.0), energia=250, tam=2.0, cor="#fff4e8")
    camera((0.12, -0.92, 1.38), (0.12, 0.6, 1.12), lente=26, fstop=4.0, foco=(0.0, -0.1, 1.1))
    render("VID_20261127_150040.mp4", 1080, 1920)


def biscoito_gengibre(loc, rot_z, m, glace, tam=0.085, seed=0):
    meio = [(0, 1.0), (0.12, 0.98), (0.21, 0.9), (0.23, 0.78), (0.18, 0.67), (0.1, 0.62), (0.17, 0.58), (0.4, 0.53), (0.46, 0.46), (0.43, 0.38),
            (0.2, 0.36), (0.19, 0.12), (0.33, -0.3), (0.32, -0.43), (0.2, -0.46), (0.07, -0.2), (0, -0.16)]
    pts = meio + [(-x, y) for x, y in reversed(meio[1:-1])]
    s = tam / 1.46
    bm = bmesh.new()
    vs = [bm.verts.new((x * s, (y - 0.27) * s, 0)) for x, y in pts]
    f = bm.faces.new(vs)
    ext = bmesh.ops.extrude_face_region(bm, geom=[f])
    for v in [e for e in ext["geom"] if isinstance(e, bmesh.types.BMVert)]:
        v.co.z += 0.006
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    me = bpy.data.meshes.new("gengibre"); bm.to_mesh(me); bm.free()
    ob = ligar(bpy.data.objects.new("gengibre", me)); me.materials.append(m)
    ob.location = loc; ob.rotation_euler = (0, 0, rot_z)
    chanfro(ob, 0.0022, 3, limite=60)
    deformar_ruido(ob, 0.0006, 0.01)
    z = 0.0068
    for ex in (-0.03, 0.03):
        e = esfera("olho_g", 0.0028, (ex * s * 1.0 / 0.5 * 0.5 * 1.4, (0.82 - 0.27) * s, z), glace); e.parent = ob
    for k in range(3):
        e = esfera("botao_g", 0.0028, (0, (0.42 - 0.27 - k * 0.12) * s, z), glace); e.parent = ob
    sorr = tubo("boca_g", [(-0.06 * s, (0.72 - 0.27) * s, z), (0, (0.69 - 0.27) * s, z), (0.06 * s, (0.72 - 0.27) * s, z)], 0.0013, glace); sorr.parent = ob
    for sx in (-1, 1):
        zz = tubo("zig", [(sx * (0.36 + 0.03 * (k % 2)) * s, (0.52 - 0.05 * k) * s, z) for k in range(4)], 0.0012, glace, tipo="POLY"); zz.parent = ob
        zz2 = tubo("zig", [(sx * (0.2 + 0.04 * k) * s, (-0.34 + 0.03 * (k % 2)) * s, z) for k in range(4)], 0.0012, glace, tipo="POLY"); zz2.parent = ob
    return ob


def panetone(loc, seed=0, celofane="#e8303c"):
    rnd = random.Random(seed)
    raiz = bpy.data.objects.new("panetone", None); ligar(raiz); raiz.location = loc
    papel = mat("papel_panetone", "#7a3a1c", rug=0.6)
    massa = mat_ruido("topo_panetone", "#6b3410", "#a35a22", escala=50, rug=0.55, bump=0.4)
    r, h = 0.075, 0.075
    fo = torno("forma_p", [(0, 0), (r, 0), (r, h)], (0, 0, 0), papel, segs=48); fo.parent = raiz
    to = torno("topo_p", [(r, h), (r * 1.03, h + 0.01), (r * 0.8, h + 0.04), (r * 0.4, h + 0.055), (0, h + 0.058)], (0, 0, 0), massa, segs=48); to.parent = raiz
    deformar_ruido(to, 0.003, 0.03)
    cel = mat_vidro("celofane", celofane, rug=0.04, ior=1.2, sombra="#ffc0c0", coat=1.0)
    perf = [(0, -0.002), (r + 0.012, -0.002), (r + 0.016, 0.03), (r + 0.016, h), (r + 0.01, h + 0.04), (r * 0.5, h + 0.07), (0.02, h + 0.085), (0.012, h + 0.1), (0.04, h + 0.16), (0.06, h + 0.19)]
    c = torno("celofane", perf, (0, 0, 0), cel, segs=40, liso=True); c.parent = raiz
    sub = c.modifiers.new("sub", "SUBSURF"); sub.levels = 1; sub.render_levels = 2
    deformar_ruido(c, 0.008, 0.012)
    fita = mat("fita_dourada", "#d9b24a", rug=0.25, metal=0.9)
    t = torno("fita_p", [(0.016, h + 0.09), (0.018, h + 0.095), (0.016, h + 0.1)], (0, 0, 0), fita, segs=24); t.parent = raiz
    for k in range(4):
        a = k * math.pi / 2 + rnd.uniform(-0.3, 0.3)
        pt = [(0.018 * math.cos(a), 0.018 * math.sin(a), h + 0.095), (0.05 * math.cos(a), 0.05 * math.sin(a), h + 0.08), (0.07 * math.cos(a + 0.4), 0.07 * math.sin(a + 0.4), h + 0.05)]
        tt = tubo("fita_cacho", pt, 0.0025, fita); tt.parent = raiz
    return raiz


@cena("IMG_20261125_093340.jpg")
def mesa_natal():
    limpar()
    hdri("christmas_photo_studio_04", forca=1.0, rot=math.radians(-30))
    toalha = mat_ruido("toalha", "#f2ede2", "#e5ddcc", escala=300, rug=0.9, bump=0.15)
    caixa("mesa_n", (1.8, 1.0, 0.03), (0, 0.2, 0.76), mat_pbr("mesa_madeira", "wood_table_001", escala=1.2, tinta="#b8a48c"), bevel=0.004)
    caixa("caminho_mesa", (1.8, 0.4, 0.002), (0, 0.15, 0.776), mat("caminho", "#7d1420", rug=0.85), bevel=0.0005)
    for i, (x, y) in enumerate(((-0.22, 0.25), (0.02, 0.32), (0.25, 0.2))):
        panetone((x, y, 0.777), seed=i)
    mass = mat_ruido("gengibre", "#9a5524", "#b8702f", escala=120, rug=0.65, bump=0.25)
    glace = mat("glace", "#fbfaf6", rug=0.4)
    prato = torno("prato", [(0, 0), (0.1, 0), (0.13, 0.012), (0.135, 0.016), (0.128, 0.016), (0.1, 0.006), (0, 0.006)], (0.05, -0.05, 0.777), mat("porcelana", "#fbfbf8", rug=0.1, coat=0.6), segs=72)
    rnd = random.Random(2)
    for k, (x, y) in enumerate(((0.0, -0.06), (0.07, -0.02), (0.1, -0.1), (-0.02, -0.13), (0.04, -0.1))):
        biscoito_gengibre((0.05 + x - 0.04, -0.05 + y + 0.04, 0.785 + k * 0.0015), rnd.uniform(-0.6, 0.6), mass, glace, seed=k)
    for k in range(4):
        biscoito_gengibre((-0.35 + k * 0.09, -0.12 + (k % 2) * 0.05, 0.777), rnd.uniform(-1, 1), mass, glace, seed=10 + k)
    luz("AREA", (-0.8, -0.8, 1.6), (0, 0.1, 0.8), energia=120, tam=1.4, cor="#fff1dc")
    camera((0.1, -0.62, 1.22), (0.0, 0.12, 0.83), lente=26, fstop=3.5, foco=(0.03, -0.05, 0.8))
    render("IMG_20261125_093340.jpg", 1080, 1080)


@cena("IMG_20261128_155500.jpg")
def cuca():
    limpar()
    hdri("comfy_cafe", forca=0.9, rot=math.radians(80))
    caixa("balcao", (1.6, 0.8, 0.04), (0, 0.2, 0.9), mat_pbr("balcao_m", "wood_table_001", escala=1.0, tinta="#a89880"), bevel=0.003)
    al = mat("aluminio", "#6a6d72", rug=0.45, metal=1.0)
    W, D, H = 0.34, 0.24, 0.055
    fundo = caixa("forma_fundo", (W, D, 0.002), (0, 0, 0.921), al, bevel=0.0008)
    for (x, y, sx, sy) in ((0, -D / 2, W, 0.0015), (0, D / 2, W, 0.0015), (-W / 2, 0, 0.0015, D), (W / 2, 0, 0.0015, D)):
        caixa("forma_lado", (sx, sy, H), (x, y, 0.92 + H / 2), al, bevel=0.0006)
    massa = mat_ruido("cuca_massa", "#a8701e", "#d09a38", escala=40, rug=0.6, bump=0.2)
    corpo = caixa("cuca_corpo", (W - 0.004, D - 0.004, 0.048), (0, 0, 0.92 + 0.024), massa, bevel=0.01, segs=4)
    farofa = mat_ruido("farofa", "#a87628", "#d8a650", escala=300, rug=0.7, bump=0.5)
    acucar = mat("acucar", "#fbf6ea", rug=0.9)
    rnd = random.Random(9)
    bm = bmesh.new()
    for k in range(1100):
        x, y = rnd.uniform(-W / 2 + 0.008, W / 2 - 0.008), rnd.uniform(-D / 2 + 0.008, D / 2 - 0.008)
        r = rnd.uniform(0.0025, 0.0065)
        mtx = Matrix.Translation((x, y, 0.92 + 0.048 + r * 0.4 + rnd.uniform(0, 0.004))) @ Euler((rnd.uniform(0, 3), rnd.uniform(0, 3), rnd.uniform(0, 3))).to_matrix().to_4x4() @ Matrix.Diagonal((rnd.uniform(0.7, 1.3), rnd.uniform(0.7, 1.3), rnd.uniform(0.5, 0.9), 1))
        res = bmesh.ops.create_icosphere(bm, subdivisions=1, radius=r, matrix=mtx)
        if k % 18 == 0:
            for v in res["verts"]:
                for f in v.link_faces:
                    f.material_index = 1
    me = bpy.data.meshes.new("farofa"); bm.to_mesh(me); bm.free()
    fo = ligar(bpy.data.objects.new("farofa", me)); me.materials.append(farofa); me.materials.append(acucar)
    # vapor: volume com ruído, mais denso perto da cuca
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0.02, 1.12))
    v = bpy.context.active_object; v.scale = (0.3, 0.22, 0.34)
    mv = bpy.data.materials.new("vapor"); mv.use_nodes = True
    nt = mv.node_tree; nt.nodes.remove(nt.nodes["Principled BSDF"])
    vol = nt.nodes.new("ShaderNodeVolumePrincipled"); vol.inputs["Color"].default_value = (1, 1, 1, 1)
    tc = nt.nodes.new("ShaderNodeTexCoord"); nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 3.0; nz.inputs["Detail"].default_value = 6
    nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])
    gr = nt.nodes.new("ShaderNodeSeparateXYZ"); nt.links.new(tc.outputs["Object"], gr.inputs[0])
    mr = nt.nodes.new("ShaderNodeMapRange"); mr.inputs["From Min"].default_value = 0.5; mr.inputs["From Max"].default_value = 0.72
    nt.links.new(nz.outputs["Fac"], mr.inputs["Value"])
    alt = nt.nodes.new("ShaderNodeMapRange"); alt.inputs["From Min"].default_value = 0.5; alt.inputs["From Max"].default_value = -0.5
    nt.links.new(gr.outputs["Z"], alt.inputs["Value"])
    mul = nt.nodes.new("ShaderNodeMath"); mul.operation = "MULTIPLY"
    nt.links.new(mr.outputs[0], mul.inputs[0]); nt.links.new(alt.outputs[0], mul.inputs[1])
    mul2 = nt.nodes.new("ShaderNodeMath"); mul2.operation = "MULTIPLY"; mul2.inputs[1].default_value = 6.0
    nt.links.new(mul.outputs[0], mul2.inputs[0]); nt.links.new(mul2.outputs[0], vol.inputs["Density"])
    nt.links.new(vol.outputs[0], nt.nodes["Material Output"].inputs["Volume"])
    v.data.materials.append(mv)
    luz("AREA", (0.2, 0.9, 1.5), (0, 0, 1.0), energia=140, tam=1.0, cor="#fff1dc")
    luz("AREA", (-0.9, -0.5, 1.5), (0, 0, 0.95), energia=60, tam=1.2, cor="#fff4e8")
    camera((0.05, -0.36, 1.18), (0, 0.04, 0.97), lente=26, fstop=3.5, foco=(0, 0, 0.97))
    render("IMG_20261128_155500.jpg", 1080, 1080, exposicao=-0.4)


# ================================================================== escritório (RH, calendário, redação)

@cena("IMG_20261103_180001.jpg")
def caneca_rh():
    limpar()
    hdri("unfinished_office", forca=0.9, rot=math.radians(20))
    caixa("mesa_rh", (1.6, 0.8, 0.03), (0, 0.2, 0.735), mat_ruido("mdf_branco", "#ecebe6", "#e2e0da", escala=40, rug=0.4), bevel=0.003)
    rnd = random.Random(3)
    z = 0.75
    for k, cor in enumerate(["#d8c39a", "#2a5caa", "#d8c39a", "#c0392b", "#d8c39a", "#e2a72e", "#d8c39a", "#3a8c5a", "#d8c39a", "#5b6b7a", "#d8c39a"]):
        e = rnd.uniform(0.01, 0.022)
        pasta_arquivo((0.12 + rnd.uniform(-0.015, 0.015), 0.1 + rnd.uniform(-0.01, 0.01), z + e / 2), cor, giro=rnd.uniform(-0.12, 0.12), esp=e)
        z += e
    caneca((-0.12, -0.02, 0.75), tex("caneca_rh"), olhar=(-0.05, -0.55, 0.98), cor="#f6f4ef", nome="caneca_rh")
    caixa("teclado_fundo", (0.44, 0.14, 0.02), (-0.35, 0.3, 0.76), mat("tec_branco", "#e7e7ea", rug=0.4), bevel=0.004)
    ph("potted_plant_04", loc=(-0.5, 0.45, 0.75), esc=1.0)
    luz("AREA", (0.6, -0.6, 2.0), (0, 0.1, 0.8), energia=200, tam=1.6, cor="#fff6ea")
    camera((-0.06, -0.38, 0.9), (0.02, 0.08, 0.83), lente=26, fstop=2.8, foco=(-0.12, -0.02, 0.8))
    render("IMG_20261103_180001.jpg", 1080, 1080)


@cena("IMG_20261124_195012.jpg")
def calendario_ferias():
    limpar()
    mundo_cor("#1a1c22", 0.25)
    caixa("mesa_c", (1.6, 0.8, 0.03), (0, 0.2, 0.735), mat_ruido("mdf_branco", "#e9e8e3", "#dcdad3", escala=40, rug=0.4), bevel=0.003)
    parede((0, 0.65, 1.3), 4, 2.6, m=mat("parede_esc", "#c9c6bf", rug=0.9))
    calendario_mesa((0.0, 0.12, 0.75), giro=-8)
    caneta = tubo("caneta", [(-0.25, -0.05, 0.755), (-0.1, -0.08, 0.755)], 0.0045, mat("caneta_verm", "#c4161c", rug=0.3))
    caixa("teclado_c", (0.44, 0.14, 0.02), (0.36, -0.08, 0.76), mat("tec_branco", "#e7e7ea", rug=0.4), bevel=0.004, rot=(0, 0, 0.1))
    luz("AREA", (-0.45, -0.05, 1.15), (0, 0.1, 0.8), energia=22, tam=0.3, cor="#ffc98a")
    luz("AREA", (0.6, -0.9, 2.3), (0, 0.1, 0.8), energia=10, tam=1.6, cor="#dfe8ff")
    camera((0.03, -0.22, 0.93), (0.0, 0.11, 0.82), lente=26, fstop=3.5, foco=(0.0, 0.08, 0.82))
    render("IMG_20261124_195012.jpg", 1080, 1080, exposicao=-0.2)


@cena("IMG_20261127_152011.jpg")
def redacao():
    limpar()
    hdri("unfinished_office", forca=1.0, rot=math.radians(-40))
    caixa("mesa_r", (1.6, 0.8, 0.03), (0, 0.15, 0.735), mat_ruido("mdf_cinza", "#c8c6c0", "#bdbab3", escala=40, rug=0.45), bevel=0.003)
    monitor(tex("redacao_tela1"), (-0.3, 0.33, 0.75), giro=8, forca=1.6, nome="mon_r1", cor="#202226")
    monitor(tex("redacao_tela2"), (0.32, 0.33, 0.75), giro=-8, forca=1.6, nome="mon_r2", cor="#202226")
    bl = plano_img("bloco", tex("bloco_quem"), 0.15, (0.02, -0.12, 0.7515), (-math.pi / 2, 0, math.radians(8)), alfa=False, rug=0.85)
    bl.rotation_euler = (math.radians(-90), 0, math.radians(8))
    bl.rotation_euler = (math.radians(90), 0, 0)
    bl.rotation_euler = (0, 0, 0)
    # o bloco fica deitado: plano de imagem no XZ girado para o plano XY
    bl.rotation_euler = (math.radians(-90), 0, math.radians(8))
    caixa("bloco_base", (0.152, 0.205, 0.008), (0.02, -0.12, 0.7505), mat("bloco_papel", "#f7f0c4", rug=0.85), bevel=0.001, rot=(0, 0, math.radians(8)))
    bl.location = (0.02, -0.12, 0.7552)
    tubo("caneta_r", [(0.13, -0.18, 0.757), (0.18, -0.05, 0.757)], 0.0045, mat("caneta_az", "#1b3d9c", rug=0.3))
    caneca((-0.22, -0.12, 0.75), None, cor="#2b2b2b", nome="copo_r")
    teclado((-0.2, 0.08, 0.752), giro=2, cor_tecla="#2f3034", cor_destaque="#2f3034", legendas=False, nome="tec_r")
    luz("AREA", (0.5, -0.7, 2.2), (0, 0.1, 0.8), energia=220, tam=1.8, cor="#f4f8ff")
    camera((0.04, -0.48, 1.12), (0.03, 0.12, 0.8), lente=26, fstop=4.5, foco=(0.02, -0.12, 0.76))
    render("IMG_20261127_152011.jpg", 1080, 1080)


# ================================================================== moto, golfe, setup do Chico, praia

@cena("story_20261127_190150.jpg")
def painel_moto():
    limpar()
    hdri("cloudy_cliffside_road", forca=1.0, rot=math.radians(20))
    chao(textura="asphalt_02", escala=0.4, fade=(3, 12), tam=40)
    M = moto((0, 0, 0), giro=0, laco=False)
    cx, cy, cz = M["painel"]
    camera((cx - 0.55, 0.04, 1.42), (cx + 1.6, -0.02, 0.85), lente=26, fstop=5.6, rolo=-5, foco=(cx, 0, cz))
    sol((80, 0, 200), energia=1.2, cor="#ffc890", ang=3)
    render("story_20261127_190150.jpg", 1080, 1920, exposicao=0.0)


@cena("IMG_9011.jpg")
def golfe():
    limpar()
    hdri("limpopo_golf_course", forca=1.0, rot=math.radians(320))
    sombra = plano("sombra", 30, 30, (0, 0, 0), (0, 0, 0), mat("grama_sombra", "#4a6a30"))
    sombra.rotation_euler = (math.radians(-90), 0, 0)
    sombra.is_shadow_catcher = True
    carrinho_golfe((0, 0, 0), giro=-28, adesivo_png=tex("escudo_adesivo"))
    sol((48, 0, 140), energia=4.0, cor="#fff3e0", ang=1.5)
    camera((2.8, -3.0, 1.45), (0.1, 0.0, 0.8), lente=26, fstop=8.0, foco=(0.6, -0.3, 0.6))
    render("IMG_9011.jpg", 1080, 1080)


@cena("IMG_20260910_193020.jpg")
def setup_chico():
    limpar()
    mundo_cor("#0a0a10", 0.05)
    chao(m=mat_pbr("piso_ch", "floor_tiles_06", escala=0.7, proj="FLAT", tinta="#d8d2c8"), tam=8)
    azul = mat_pbr("parede_azul", "painted_plaster_wall", escala=1.2, tinta="#4f7fb8", nor=0.4)
    parede((0, 0.6, 1.35), 4, 2.7, m=azul)
    parede((-1.2, -0.5, 1.35), 3, 2.7, rot_z=math.pi / 2, m=azul)
    mesa(1.2, 0.6, 0.74, m=mat_ruido("mdf_preto", "#1b1b1d", "#232326", escala=40, rug=0.4))
    info = monitor(tex("chico_tela"), (0.05, 0.2, 0.74), giro=0, forca=1.8, nome="mon_ch")
    lula_boneco((0.22, 0.2, info["zc"] + info["H"] / 2 + 0.002), tam=0.095)
    teclado((-0.13, -0.05, 0.742), giro=0, cor_tecla="#1d1d20", cor_destaque="#29e07a", legendas=False, nome="tec_ch")
    cadeira_gamer((0.05, -0.75, 0), giro=200)
    ring_light((-0.62, -0.25, 0), alt=1.55, ligada=True, forca=8)
    luz("AREA", (-0.62, -0.25, 1.55), (0.05, -0.6, 1.1), energia=80, tam=0.45, cor="#fff3e2")
    chapeu_vaqueiro((-1.17, -0.3, 1.7), rot=(0, math.radians(80), 0))
    fita_led((-0.6, 0.58, 0.95), (0.6, 0.58, 0.95), "#29e07a", forca=12)
    luz("POINT", (0.8, -1.6, 2.4), energia=30, cor="#ffe2b8", sombra_macia=0.3)
    camera((1.05, -2.0, 1.55), (-0.25, 0.0, 1.1), lente=24, fstop=8.0, foco=(0.05, -0.3, 1.1))
    render("IMG_20260910_193020.jpg", 1080, 1080, exposicao=0.2)


@cena("IMG_20250921_071833.jpg")
def praia_pesca():
    limpar()
    hdri("fish_hoek_beach", forca=1.0, rot=math.radians(-75))
    areia = mat_pbr("areia", "damp_beach_sand", escala=0.6, proj="FLAT", rug_mult=0.45, nor=0.8, tinta="#d8c8b0")
    chao(m=areia, tam=60, fade=(6, 16))
    # rede de pesca estendida: malha irregular de fios, um pouco embolada
    fio = mat("fio_rede", "#e2dccb", rug=0.7)
    rnd = random.Random(1)
    def z(x, y):
        return 0.003 + 0.012 * max(0, math.sin(x * 7 + y * 3)) * (0.5 + 0.5 * math.sin(y * 5))
    for i in range(34):
        x = -0.85 + i * 0.05
        tubo("fio", [(x + rnd.uniform(-0.012, 0.012) + 0.04 * math.sin(k * 0.7 + i), -0.75 + k * 0.08, z(x, -0.75 + k * 0.08)) for k in range(17)], 0.0011, fio)
    for k in range(17):
        y = -0.75 + k * 0.08
        tubo("fio", [(-0.85 + i * 0.1 + 0.03 * math.sin(i + k), y + rnd.uniform(-0.015, 0.015), z(-0.85 + i * 0.1, y)) for i in range(18)], 0.0011, fio)
    corda = mat("corda", "#c8b48a", rug=0.8)
    tubo("corda", [(-0.9, 0.6, 0.01), (-0.3, 0.57, 0.01), (0.4, 0.62, 0.01), (0.95, 0.58, 0.01)], 0.006, corda)
    boia = mat("boia", "#e2752a", rug=0.6)
    for k in range(6):
        cilindro("boia", 0.03, 0.05, (-0.82 + k * 0.33, 0.6, 0.03), boia, rot=(0, math.pi / 2, 0), bevel=0.01)
    escama = mat("escama", "#c9d3da", rug=0.15, metal=0.7, coat=0.8)
    for k, (x, y, r) in enumerate(((-0.22, 0.05, 0.4), (0.06, -0.08, -0.2), (0.28, 0.18, 1.2))):
        peixe((x, y, 0.018), rot_z=r, tam=0.17 + k * 0.01, m=escama)
    # navio cargueiro no horizonte
    casco = mat("casco", "#2a2626", rug=0.6)
    cont = [mat("cont" + c, c, rug=0.7) for c in ("#8a3a2a", "#2a4a7a", "#7a7a6a", "#3a6a4a")]
    import mathutils
    antes = set(bpy.data.objects)
    caixa("navio_casco", (180, 28, 14), (0, 0, 3), casco, bevel=2)
    for k in range(14):
        for j2 in range(3):
            caixa("container", (11, 24, 2.6), (-75 + k * 11.6, 0, 11 + j2 * 2.7), cont[(k + j2) % 4], bevel=0.2)
    caixa("navio_torre", (14, 22, 18), (80, 0, 18), mat("torre", "#e8e4da", rug=0.6), bevel=0.5)
    mover(novos_desde(antes), (-900, 4200, -6), 8)
    sol((10, 0, 100), energia=1.5, cor="#ffc080", ang=2)
    camera((0.05, -1.3, 1.45), (0.0, 1.5, 0.25), lente=26, fstop=11.0, foco=(0, -0.3, 0))
    render("IMG_20250921_071833.jpg", 1280, 960, exposicao=0.1)


# ================================================================== testes de pose (calibração)

@cena("teste_pose")
def teste_pose():
    limpar(com_gente=True)
    mundo_cor("#808080", 1.0)
    p = pessoa("chico")
    # braço direito acenando: braço para o lado e para cima, antebraço para cima
    apontar(p, "upperarm_r", (-0.8, -0.1, 0.25))
    apontar(p, "lowerarm_r", (-0.15, -0.1, 1.0))
    apontar(p, "hand_r", (-0.05, -0.05, 1.0))
    # mão esquerda: punho com polegar para cima
    apontar(p, "upperarm_l", (0.3, -0.5, -0.8))
    apontar(p, "lowerarm_l", (0.1, -1.0, 0.0))
    fechar_mao(p, "l", curva=80, polegar=0)
    p.por((0, 0, 0))
    luz("AREA", (1, -2, 2.5), (0, 0, 1.2), energia=300, tam=2)
    camera((0.0, -2.2, 1.35), (0.0, 0, 1.2), lente=50, fstop=0)
    render("teste_pose", 768, 768)
    # close da mão esquerda
    camera(p.osso("hand_l") + Vector((0.05, -0.35, 0.1)), p.osso("hand_l"), lente=50, fstop=0)
    render("teste_mao", 768, 768)


# ================================================================== principal

if __name__ == "__main__":
    args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    for nome in (args or list(CENAS)):
        try:
            CENAS[nome]()
        except Exception:
            traceback.print_exc()
            print("FALHOU", nome)
