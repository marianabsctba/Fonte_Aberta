# Veículos e objetos grandes modelados por código: moto esportiva, carrinho de golfe, cadeira gamer, ring light, sedã.
import math, random
from mathutils import Vector
from lib import *


def superelipse(w, h, n, p=3.0):
    pts = []
    for k in range(n):
        t = 2 * math.pi * k / n
        c, s = math.cos(t), math.sin(t)
        pts.append((w * math.copysign(abs(c) ** (2 / p), c), h * math.copysign(abs(s) ** (2 / p), s)))
    return pts


def loft(nome, secoes, m, n=24, sub=2, eixo="X", tampas=True):
    """Superfície por seções. secoes = [(pos, zb, zt, meia_largura, p), ...] ao longo do eixo X (ou Y)."""
    verts, faces = [], []
    for pos, zb, zt, w, *resto in secoes:
        p = resto[0] if resto else 3.0
        zc, hh = (zb + zt) / 2, (zt - zb) / 2
        for y, z in superelipse(w, hh, n, p):
            verts.append((pos, y, zc + z) if eixo == "X" else (y, pos, zc + z))
    S = len(secoes)
    for i in range(S - 1):
        for k in range(n):
            a, b = i * n + k, i * n + (k + 1) % n
            faces.append((a, b, b + n, a + n))
    if tampas:
        faces.append(tuple(range(n))[::-1])
        faces.append(tuple(range((S - 1) * n, S * n)))
    ob = malha(nome, verts, faces, m)
    bm = bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(ob.data); bm.free()
    if sub:
        sd = ob.modifiers.new("sub", "SUBSURF"); sd.levels = 1; sd.render_levels = sub
    suave(ob, 80)
    return ob


def fita_plana(nome, pts2d, largura, m, fechada=False):
    """Fita (laço de presente): curva 2D extrudada; o objeto fica no plano XY local e a largura em Z local."""
    cu = bpy.data.curves.new(nome, "CURVE"); cu.dimensions = "2D"; cu.extrude = largura / 2; cu.resolution_u = 16
    cu.fill_mode = "NONE"
    sp = cu.splines.new("NURBS"); sp.points.add(len(pts2d) - 1)
    for p, (x, y) in zip(sp.points, pts2d):
        p.co = (x, y, 0, 1)
    sp.use_cyclic_u = fechada; sp.use_endpoint_u = not fechada; sp.order_u = 4
    ob = ligar(bpy.data.objects.new(nome, cu))
    cu.materials.append(m)
    sol = ob.modifiers.new("esp", "SOLIDIFY") if False else None
    return ob


def laco_presente(loc, m, tam=0.12, rot=(0, 0, 0), raiz=None):
    """Laço grande de fita de presente: duas alças, nó e duas pontas."""
    base = bpy.data.objects.new("laco", None); ligar(base); base.location = loc; base.rotation_euler = rot
    if raiz:
        base.parent = raiz
    for s in (1, -1):
        alca = [(0, 0), (s * tam * 0.5, tam * 0.45), (s * tam * 1.0, tam * 0.5), (s * tam * 1.1, tam * 0.05), (s * tam * 0.8, -tam * 0.25), (s * tam * 0.3, -tam * 0.1), (0, 0)]
        a = fita_plana("laco_alca", alca, tam * 0.42, m); a.parent = base
        a.rotation_euler = (math.pi / 2, 0, 0)
        ponta = [(0, 0), (s * tam * 0.2, -tam * 0.4), (s * tam * 0.45, -tam * 0.85), (s * tam * 0.55, -tam * 1.2)]
        p = fita_plana("laco_ponta", ponta, tam * 0.38, m); p.parent = base
        p.rotation_euler = (math.pi / 2, 0, s * 0.25)
    n = esfera("laco_no", tam * 0.16, (0, 0, 0), m, esc=(1.1, 0.8, 1.0)); n.parent = base
    return base


# ------------------------------------------------------------------ moto esportiva

def pneu(nome, r_aro, r_ext, larg, m):
    meia = larg / 2
    perf = [(r_aro, -meia * 0.85), (r_ext - 0.03, -meia), (r_ext - 0.008, -meia * 0.8), (r_ext, -meia * 0.35), (r_ext + 0.002, 0), (r_ext, meia * 0.35), (r_ext - 0.008, meia * 0.8), (r_ext - 0.03, meia), (r_aro, meia * 0.85)]
    return torno(nome, perf, (0, 0, 0), m, segs=96)


def roda_moto(nome, x, z, r_ext=0.3, larg=0.11, disco=True, raiz=None, cor_aro="#151515", friso="#d01818"):
    base = bpy.data.objects.new(nome, None); ligar(base); base.location = (x, 0, z); base.rotation_euler = (math.pi / 2, 0, 0)
    if raiz:
        base.parent = raiz
    borracha = mat_ruido("borracha", "#121212", "#1c1c1c", escala=300, rug=0.75, bump=0.2)
    aro_m = mat("aro_" + nome, cor_aro, rug=0.3, metal=0.6, coat=0.6)
    r_aro = 0.216
    t = pneu(nome + "_pneu", r_aro, r_ext, larg, borracha); t.parent = base
    aro = torno(nome + "_aro", [(r_aro - 0.025, -larg * 0.4), (r_aro + 0.002, -larg * 0.42), (r_aro + 0.004, -larg * 0.35), (r_aro - 0.005, -larg * 0.3), (r_aro - 0.005, larg * 0.3), (r_aro + 0.004, larg * 0.35), (r_aro + 0.002, larg * 0.42), (r_aro - 0.025, larg * 0.4)], (0, 0, 0), aro_m, segs=96)
    aro.parent = base
    fr = torno(nome + "_friso", [(r_aro - 0.004, -larg * 0.425), (r_aro + 0.001, -larg * 0.425)], (0, 0, 0), mat("friso", friso, rug=0.3), segs=96); fr.parent = base
    cubo = cilindro(nome + "_cubo", 0.05, larg * 0.7, (0, 0, 0), aro_m, bevel=0.006); cubo.parent = base
    for k in range(5):
        a = k * 2 * math.pi / 5
        for d in (-0.12, 0.12):
            aa = a + d
            mid = (r_aro - 0.025 + 0.05) / 2
            ra = caixa(nome + "_raio", (r_aro - 0.075, 0.016, 0.012), (math.cos(aa) * (0.05 + (r_aro - 0.075) / 2), math.sin(aa) * (0.05 + (r_aro - 0.075) / 2), 0), aro_m, bevel=0.003, rot=(0, 0, aa))
            ra.parent = base
    if disco:
        dm = mat("disco", "#9a9ca0", rug=0.25, metal=1.0)
        dd = torno(nome + "_disco", [(0.07, -0.004), (0.15, -0.004), (0.15, 0.004), (0.07, 0.004)], (0, 0, -larg * 0.5 - 0.01), dm, segs=96); dd.parent = base
        cal = caixa(nome + "_pinca", (0.09, 0.05, 0.035), (0.11, 0.08, -larg * 0.5 - 0.012), mat("pinca", "#c8a23a", rug=0.3, metal=0.8), bevel=0.008, rot=(0, 0, 0.6)); cal.parent = base
    return base


def mat_carenagem(nome="carenagem", cor="#c8101e", baixo="#121214", z_corte=0.5):
    m = bpy.data.materials.new(nome); m.use_nodes = True
    nt = m.node_tree; p = nt.nodes["Principled BSDF"]
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ"); nt.links.new(tc.outputs["Object"], sep.inputs[0])
    # faixa de corte inclinada (sobe para trás)
    som = nt.nodes.new("ShaderNodeMath"); som.operation = "MULTIPLY_ADD"; som.inputs[1].default_value = 0.25
    nt.links.new(sep.outputs["X"], som.inputs[0]); nt.links.new(sep.outputs["Z"], som.inputs[2])
    st = nt.nodes.new("ShaderNodeMath"); st.operation = "GREATER_THAN"; st.inputs[1].default_value = z_corte
    nt.links.new(som.outputs[0], st.inputs[0])
    mx = nt.nodes.new("ShaderNodeMix"); mx.data_type = "RGBA"
    nt.links.new(st.outputs[0], mx.inputs[0])
    mx.inputs[6].default_value = C(baixo); mx.inputs[7].default_value = C(cor)
    nt.links.new(mx.outputs[2], p.inputs["Base Color"])
    p.inputs["Roughness"].default_value = 0.22
    p.inputs["Coat Weight"].default_value = 1.0
    p.inputs["Coat Roughness"].default_value = 0.03
    return m


def moto(loc=(0, 0, 0), giro=0.0, inclina=0.0, laco=True, painel="moto_painel"):
    """Moto esportiva vermelha e preta (frente em +X). Devolve dict com a raiz e pontos úteis."""
    raiz = bpy.data.objects.new("moto", None); ligar(raiz)
    raiz.location = loc; raiz.rotation_euler = (math.radians(inclina), 0, math.radians(giro))
    car = mat_carenagem()
    preto = mat("preto_fosco", "#141416", rug=0.55)
    preto_br = mat("preto_brilho", "#0d0d0f", rug=0.15, coat=0.8)
    cromo = mat("cromo", "#d8dadd", rug=0.08, metal=1.0)
    alum = mat("alum_moto", "#a6a9ad", rug=0.3, metal=1.0)
    couro = mat_ruido("banco", "#151517", "#202024", escala=400, rug=0.6, bump=0.15)
    R = 0.3
    fx, rx = 0.70, -0.68
    fr = roda_moto("roda_d", fx, R, larg=0.11, raiz=raiz)
    tr = roda_moto("roda_t", rx, R, larg=0.15, disco=False, raiz=raiz)
    # garfo dianteiro (cáster ~24 graus)
    ang = math.radians(24)
    topo = Vector((fx - 0.42 * math.sin(ang) * 1.0 - 0.02, 0, R + 0.62))
    for s in (1, -1):
        base_g = Vector((fx, s * 0.075, R))
        cima = Vector((topo.x, s * 0.075, topo.z))
        mid = base_g.lerp(cima, 0.45)
        tubo("garfo_baixo", [base_g, mid], 0.026, alum, tipo="POLY").parent = raiz
        tubo("garfo_cima", [mid, cima], 0.022, mat("garfo_ouro", "#c8a23a", rug=0.2, metal=1.0), tipo="POLY").parent = raiz
    caixa("mesa_garfo", (0.1, 0.2, 0.025), (topo.x, 0, topo.z + 0.01), alum, bevel=0.006, rot=(0, ang, 0)).parent = raiz
    # guidão (semi-guidões), manoplas e manetes
    for s in (1, -1):
        g0 = Vector((topo.x + 0.01, s * 0.09, topo.z - 0.01))
        g1 = Vector((topo.x - 0.1, s * 0.33, topo.z - 0.05))
        tubo("guidao", [g0, g1], 0.012, preto_br, tipo="POLY").parent = raiz
        mg = g0.lerp(g1, 0.62)
        tubo("manopla", [mg, g1 + (g1 - g0).normalized() * 0.03], 0.017, mat_ruido("manopla", "#18181a", "#222", escala=600, rug=0.8, bump=0.4), tipo="POLY").parent = raiz
        mn0 = g0.lerp(g1, 0.5) + Vector((0.03, 0, 0.0))
        tubo("manete", [mn0, mn0 + Vector((0.035, s * 0.12, -0.01))], 0.0055, alum, tipo="POLY").parent = raiz
    # carenagem frontal + lateral
    loft("carenagem", [(1.0, 0.72, 0.76, 0.02, 2.0), (0.92, 0.64, 0.86, 0.09, 2.2), (0.78, 0.50, 0.95, 0.15, 2.4), (0.58, 0.38, 0.93, 0.17, 2.6),
                       (0.34, 0.30, 0.80, 0.17, 2.8), (0.12, 0.33, 0.70, 0.16, 2.8), (-0.02, 0.40, 0.66, 0.14, 2.6)], car, n=28).parent = raiz
    # tanque, banco e rabeta
    loft("tanque", [(0.50, 0.78, 0.92, 0.13, 2.4), (0.42, 0.74, 1.03, 0.18, 2.8), (0.2, 0.72, 1.02, 0.19, 3.0), (0.02, 0.74, 0.93, 0.15, 3.0), (-0.06, 0.76, 0.86, 0.11, 2.6)], car, n=28).parent = raiz
    loft("banco", [(-0.04, 0.78, 0.87, 0.12, 3.2), (-0.25, 0.80, 0.88, 0.13, 3.6), (-0.45, 0.82, 0.9, 0.11, 3.4), (-0.52, 0.85, 0.92, 0.08, 3.0)], couro, n=24).parent = raiz
    loft("rabeta", [(-0.40, 0.72, 0.86, 0.12, 3.0), (-0.6, 0.78, 0.93, 0.1, 3.0), (-0.8, 0.85, 0.97, 0.06, 2.8), (-0.9, 0.9, 0.96, 0.02, 2.4)], car, n=24).parent = raiz
    # para-brisa fumê
    fume = mat("fume", "#20242a", rug=0.03, transm=0.75, ior=1.5)
    loft("parabrisa", [(0.80, 0.93, 0.95, 0.12, 2.2), (0.70, 0.96, 1.08, 0.13, 2.4), (0.6, 1.0, 1.12, 0.11, 2.4), (0.56, 1.03, 1.1, 0.08, 2.2)], fume, n=20, tampas=False).parent = raiz
    # faróis (dois olhos)
    farol = mat("farol", "#e8eef4", rug=0.02, metal=0.0, transm=0.6, coat=1.0)
    for s in (1, -1):
        f = esfera("farol", 0.04, (0.93, s * 0.05, 0.775), farol, esc=(0.7, 0.8, 0.35), rot=(s * 0.3, 0, 0))
        f.parent = raiz
    # motor, escape, balança, pedaleiras
    caixa("motor", (0.42, 0.24, 0.3), (0.12, 0, 0.42), mat("motor", "#2a2b2e", rug=0.45, metal=0.6), bevel=0.03, segs=3).parent = raiz
    tubo("escape", [(0.42, -0.08, 0.38), (0.45, -0.08, 0.25), (0.2, -0.1, 0.18), (-0.15, -0.14, 0.26), (-0.35, -0.17, 0.38)], 0.022, preto_br).parent = raiz
    pon = cilindro("ponteira", 0.055, 0.3, (-0.45, -0.18, 0.42), mat("ponteira", "#2b2c30", rug=0.3, metal=0.9), rot=(0, math.radians(75), 0), bevel=0.01)
    pon.parent = raiz
    for s in (1, -1):
        tubo("balanca", [(-0.02, s * 0.08, 0.42), (rx, s * 0.085, R)], 0.028, alum, tipo="POLY").parent = raiz
        tubo("pedaleira", [(-0.12, s * 0.1, 0.38), (-0.12, s * 0.2, 0.38)], 0.01, alum, tipo="POLY").parent = raiz
    tubo("amortecedor", [(-0.1, 0, 0.45), (-0.25, 0, 0.75)], 0.03, mat("mola", "#d01818", rug=0.3), tipo="POLY").parent = raiz
    # para-lama dianteiro
    loft("paralama", [(fx + 0.2, R + 0.25, R + 0.28, 0.07, 2.4), (fx + 0.05, R + 0.31, R + 0.34, 0.075, 2.4), (fx - 0.12, R + 0.29, R + 0.32, 0.07, 2.4), (fx - 0.22, R + 0.22, R + 0.25, 0.065, 2.4)], car, n=16).parent = raiz
    # suporte de placa (sem placa)
    caixa("suporte_placa", (0.02, 0.17, 0.12), (-0.92, 0, 0.78), preto, bevel=0.004, rot=(0, 0.5, 0)).parent = raiz
    caixa("lanterna", (0.04, 0.12, 0.03), (-0.9, 0, 0.92), mat("lanterna", "#7a0a0a", rug=0.1, coat=1.0), bevel=0.01).parent = raiz
    # retrovisores
    for s in (1, -1):
        tubo("haste_retro", [(0.72, s * 0.17, 0.98), (0.7, s * 0.24, 1.02)], 0.006, preto, tipo="POLY").parent = raiz
        esfera("retrovisor", 0.05, (0.69, s * 0.27, 1.03), preto_br, esc=(0.35, 1.0, 0.55)).parent = raiz
    # painel TFT
    cx = topo.x + 0.03
    cz = topo.z + 0.1
    caixa("painel_caixa", (0.05, 0.2, 0.13), (cx + 0.01, 0, cz), preto, bevel=0.01, rot=(0, math.radians(-35), 0)).parent = raiz
    tela = plano("painel_tela", 0.17, 0.109, (cx - 0.014, 0, cz + 0.016), (0, 0, 0), mat_tela("painel", tex(painel), 3.0))
    tela.rotation_euler = (math.radians(-35), 0, math.radians(-90))
    tela.parent = raiz
    # cavalete lateral (moto apoiada)
    tubo("cavalete", [(-0.05, 0.12, 0.3), (-0.12, 0.3, 0.0)], 0.012, preto, tipo="POLY").parent = raiz
    if laco:
        lm = mat("fita_laco", "#e0b84a", rug=0.3, metal=0.3)
        g = Vector((topo.x - 0.03, 0, topo.z + 0.02))
        laco_presente((g.x, 0.0, g.z + 0.09), lm, tam=0.17, rot=(0, 0, math.radians(90)), raiz=raiz)
        for s in (1, -1):
            tubo("fita_guidao", [(g.x + 0.01, s * 0.05, g.z - 0.005), (g.x - 0.02, s * 0.18, g.z - 0.03)], 0.012, lm, tipo="POLY").parent = raiz
    atualizar()
    return dict(raiz=raiz, topo=topo, painel=(cx, 0, cz))


# ------------------------------------------------------------------ carrinho de golfe

def carrinho_golfe(loc=(0, 0, 0), giro=0.0, cor="#f2f1ec", adesivo_png=None):
    raiz = bpy.data.objects.new("carrinho", None); ligar(raiz); raiz.location = loc; raiz.rotation_euler = (0, 0, math.radians(giro))
    corpo = mat("carrinho_corpo", cor, rug=0.25, coat=0.6)
    preto = mat("carrinho_preto", "#18181a", rug=0.6)
    borracha = mat_ruido("borracha_c", "#121212", "#1c1c1c", escala=300, rug=0.8, bump=0.2)
    aro = mat("aro_c", "#b8bcc2", rug=0.3, metal=1.0)
    for x in (0.82, -0.78):
        for s in (1, -1):
            b = bpy.data.objects.new("roda_c", None); ligar(b); b.parent = raiz
            b.location = (x, s * 0.5, 0.21); b.rotation_euler = (math.pi / 2, 0, 0)
            pn = pneu("pneu_c", 0.13, 0.21, 0.18, borracha); pn.parent = b
            a = torno("aro_c", [(0.0, -0.07 * s), (0.12, -0.075 * s), (0.13, -0.06 * s)], (0, 0, 0), aro, segs=48); a.parent = b
    # chassi/carroceria: frente arredondada, assoalho e traseira
    loft("frente_c", [(1.18, 0.26, 0.55, 0.38, 2.6), (1.08, 0.22, 0.66, 0.52, 3.2), (0.85, 0.22, 0.7, 0.6, 4.0), (0.62, 0.22, 0.68, 0.6, 4.0), (0.52, 0.22, 0.6, 0.56, 3.4)], corpo, n=28).parent = raiz
    caixa("assoalho", (1.0, 1.08, 0.08), (0.05, 0, 0.27), preto, bevel=0.02).parent = raiz
    loft("traseira_c", [(-0.25, 0.22, 0.62, 0.57, 4.0), (-0.6, 0.22, 0.64, 0.6, 4.0), (-1.0, 0.22, 0.6, 0.6, 3.6), (-1.12, 0.26, 0.5, 0.52, 3.0)], corpo, n=28).parent = raiz
    # banco
    banco = mat_ruido("banco_c", "#e8e4da", "#dcd6c8", escala=300, rug=0.6, bump=0.15)
    caixa("assento", (0.48, 1.0, 0.12), (-0.38, 0, 0.7), banco, bevel=0.04, segs=4).parent = raiz
    caixa("encosto", (0.12, 1.0, 0.42), (-0.62, 0, 0.98), banco, bevel=0.04, segs=4, rot=(0, -0.15, 0)).parent = raiz
    # colunas e teto
    for x, s in ((0.62, 1), (0.62, -1), (-0.7, 1), (-0.7, -1)):
        tubo("coluna", [(x, s * 0.52, 0.65), (x - 0.05 if x > 0 else x, s * 0.52, 1.85)], 0.018, preto, tipo="POLY").parent = raiz
    caixa("teto", (1.75, 1.2, 0.05), (-0.05, 0, 1.88), mat("teto_c", "#2a2a2c", rug=0.5), bevel=0.02).parent = raiz
    vidro = mat("parabrisa_c", "#ffffff", rug=0.03, transm=1.0)
    caixa("parabrisa_c", (0.01, 1.04, 1.0), (0.6, 0, 1.3), vidro, bevel=0.003, rot=(0, -0.08, 0)).parent = raiz
    # volante
    v = torno("volante", [(0.16, -0.012), (0.175, 0), (0.16, 0.012), (0.145, 0)], (0.35, 0.25, 1.0), preto, segs=48, rot=(0, math.radians(-60), 0))
    v.parent = raiz
    tubo("coluna_dir", [(0.52, 0.25, 0.6), (0.36, 0.25, 0.98)], 0.02, preto, tipo="POLY").parent = raiz
    # bolsa de tacos atrás
    bolsa = loft("bolsa", [(-0.95, 0.6, 0.62, 0.11, 2), (-0.95, 0.6, 1.4, 0.12, 2)], mat("bolsa", "#1f3b6a", rug=0.6), n=20, sub=1, eixo="X")
    bolsa.parent = raiz
    for k in range(4):
        t = tubo("taco", [(-0.97 + k * 0.02, -0.03 + k * 0.02, 1.35), (-0.98 + k * 0.02, -0.03 + k * 0.02, 1.55)], 0.012, mat("taco", "#c9ccd0", rug=0.25, metal=1.0), tipo="POLY")
        t.parent = raiz
    if adesivo_png:
        im = bpy.data.images.load(adesivo_png, check_existing=True)
        w = 0.3
        ad = plano("adesivo_c", w, w * im.size[1] / im.size[0], (0.64, -0.28, 0.95), (0, math.radians(-4.6), math.pi / 2), mat_img("adesivo_c", adesivo_png, rug=0.35, alfa=True, ext="CLIP"))
        ad.parent = raiz
    atualizar()
    return raiz


# ------------------------------------------------------------------ cadeira gamer e ring light

def cadeira_gamer(loc, giro=0.0, cor="#c81a24", cor2="#111113"):
    raiz = bpy.data.objects.new("cadeira", None); ligar(raiz); raiz.location = loc; raiz.rotation_euler = (0, 0, math.radians(giro))
    vermelho = mat_ruido("couro_verm", cor, "#a8141c", escala=500, rug=0.45, bump=0.12)
    preto = mat_ruido("couro_preto", cor2, "#1c1c20", escala=500, rug=0.5, bump=0.12)
    metal = mat("metal_cad", "#1a1a1c", rug=0.35, metal=0.8)
    # base estrela com rodízios
    for k in range(5):
        a = k * 2 * math.pi / 5
        tubo("perna", [(0, 0, 0.1), (math.cos(a) * 0.33, math.sin(a) * 0.33, 0.07)], 0.022, metal, tipo="POLY").parent = raiz
        esfera("rodizio", 0.03, (math.cos(a) * 0.33, math.sin(a) * 0.33, 0.03), preto, esc=(1.2, 0.8, 1)).parent = raiz
    cilindro("pistao", 0.028, 0.32, (0, 0, 0.26), mat("pistao", "#888", rug=0.2, metal=1.0)).parent = raiz
    # assento (frente em -Y)
    loft("assento", [(-0.26, 0.42, 0.5, 0.25, 3.0), (-0.1, 0.43, 0.52, 0.26, 3.4), (0.1, 0.43, 0.52, 0.26, 3.4), (0.24, 0.44, 0.5, 0.24, 3.0)], preto, n=24, eixo="Y").parent = raiz
    for s in (1, -1):
        loft("aba_assento", [(-0.24, 0.48, 0.56, 0.035, 2.4), (0.2, 0.48, 0.55, 0.035, 2.4)], vermelho, n=16, eixo="Y").parent = raiz
        raiz.children[-1].location.x = s * 0.24
    # encosto alto com abas laterais e almofada
    enc = loft("encosto", [(0.52, 0.27, 0.075, 0.22, 3.0), (0.62, 0.27, 0.075, 0.25, 3.2), (0.95, 0.27, 0.075, 0.22, 3.2), (1.22, 0.27, 0.075, 0.19, 3.0), (1.32, 0.27, 0.075, 0.15, 2.6)], vermelho, n=24)
    # o loft corre em X: converto para correr em Z com o objeto girado
    enc.data.transform(Matrix(((0, 0, 1, 0), (0, 1, 0, 0), (1, 0, 0, 0), (0, 0, 0, 1))))
    enc.data.transform(Matrix.Rotation(math.pi / 2, 4, "Z"))
    enc.parent = raiz
    enc.location = (0, 0.25, 0)
    enc.rotation_euler = (math.radians(-12), 0, 0)
    for s in (1, -1):
        aba = caixa("aba_encosto", (0.07, 0.1, 0.6), (s * 0.24, 0.22, 0.85), preto, bevel=0.03, segs=4, rot=(math.radians(-12), 0, s * 0.35))
        aba.parent = raiz
    caixa("almofada", (0.26, 0.08, 0.14), (0, 0.17, 1.2), preto, bevel=0.035, segs=4, rot=(math.radians(-12), 0, 0)).parent = raiz
    for s in (1, -1):
        caixa("braco", (0.07, 0.26, 0.03), (s * 0.31, -0.02, 0.7), preto, bevel=0.012).parent = raiz
        tubo("braco_haste", [(s * 0.31, 0.04, 0.47), (s * 0.31, 0.02, 0.69)], 0.015, metal, tipo="POLY").parent = raiz
    atualizar()
    return raiz


def ring_light(loc, alt=1.55, diam=0.46, ligada=True, cor="#fff4e4", forca=6.0, giro=0.0, alvo=None):
    raiz = bpy.data.objects.new("ring", None); ligar(raiz); raiz.location = loc; raiz.rotation_euler = (0, 0, math.radians(giro))
    metal = mat("tripe", "#1a1a1c", rug=0.4, metal=0.7)
    for k in range(3):
        a = k * 2 * math.pi / 3
        tubo("tripe", [(0, 0, 0.6), (math.cos(a) * 0.35, math.sin(a) * 0.35, 0.0)], 0.01, metal, tipo="POLY").parent = raiz
    tubo("haste_ring", [(0, 0, 0.6), (0, 0, alt - diam / 2)], 0.013, metal, tipo="POLY").parent = raiz
    anel = mat("anel_ring", "#f6f4ef", rug=0.3, emis=cor if ligada else None, forca=forca if ligada else 0)
    r = diam / 2
    a = torno("ring", [(r - 0.03, -0.012), (r, -0.012), (r + 0.004, 0), (r, 0.012), (r - 0.03, 0.012), (r - 0.034, 0)], (0, 0, alt), anel, segs=96, rot=(math.pi / 2, 0, 0))
    a.parent = raiz
    caixa("ring_carcaca", (diam + 0.03, 0.03, diam + 0.03), (0, 0.025, alt), metal, bevel=0.01).hide_render = True
    t = torno("ring_tras", [(r - 0.035, 0.0), (r + 0.006, 0.0), (r + 0.006, 0.02), (r - 0.035, 0.02)], (0, 0.012, alt), metal, segs=96, rot=(math.pi / 2, 0, 0))
    t.parent = raiz
    suporte = cilindro("ring_celular", 0.035, 0.012, (0, 0, alt), metal, rot=(math.pi / 2, 0, 0)); suporte.parent = raiz
    atualizar()
    return raiz


def chapeu_vaqueiro(loc, rot=(0, 0, 0), cor="#7a4a26"):
    couro = mat_ruido("couro_chapeu", cor, "#5a3418", escala=120, rug=0.55, bump=0.3)
    perf = [(0.0, 0.0), (0.2, 0.0), (0.22, 0.01), (0.24, 0.03), (0.215, 0.022), (0.17, 0.012), (0.105, 0.014), (0.1, 0.06), (0.095, 0.11), (0.08, 0.135), (0.04, 0.125), (0.0, 0.13)]
    ob = torno("chapeu", perf, loc, couro, segs=64, rot=rot)
    ob.scale = (1.0, 1.25, 1.0)
    sol = ob.modifiers.new("esp", "SOLIDIFY"); sol.thickness = 0.004
    deformar_ruido(ob, 0.004, 0.08)
    fita = torno("fita_chapeu", [(0.104, 0.016), (0.104, 0.035)], loc, mat("fita_ch", "#2a1a10", rug=0.7), segs=64, rot=rot)
    fita.scale = (1.0, 1.25, 1.0)
    return ob


def lula_boneco(loc, cor="#9be22a", tam=0.07):
    """Bonequinho de lula (vinil) para pôr em cima do monitor."""
    m = mat("vinil_lula", cor, rug=0.35, coat=0.3)
    raiz = bpy.data.objects.new("lula", None); ligar(raiz); raiz.location = loc
    s = tam
    corpo = torno("lula_corpo", [(0, s * 0.35), (s * 0.28, s * 0.38), (s * 0.3, s * 0.6), (s * 0.24, s * 0.85), (s * 0.12, s * 1.02), (0, s * 1.08)], (0, 0, 0), m, segs=32)
    corpo.parent = raiz
    for sx in (-1, 1):
        aba = esfera("lula_aleta", s * 0.14, (sx * s * 0.2, 0, s * 0.98), m, esc=(1.4, 0.4, 0.8)); aba.parent = raiz
        o = esfera("lula_olho", s * 0.075, (sx * s * 0.11, -s * 0.25, s * 0.55), mat("olho_lula", "#ffffff", rug=0.2)); o.parent = raiz
        p = esfera("lula_pupila", s * 0.04, (sx * s * 0.11, -s * 0.31, s * 0.55), mat("pupila_lula", "#111", rug=0.1)); p.parent = raiz
    for k in range(8):
        a = k * 2 * math.pi / 8
        pts = [(math.cos(a) * s * 0.18, math.sin(a) * s * 0.18, s * 0.38), (math.cos(a) * s * 0.3, math.sin(a) * s * 0.3, s * 0.12), (math.cos(a + 0.4) * s * 0.42, math.sin(a + 0.4) * s * 0.42, 0.004)]
        t = tubo("lula_tent", pts, s * 0.05, m, raios=[1.0, 0.8, 0.5]); t.parent = raiz
    atualizar()
    return raiz
