# Cenas com pessoas, parte 3: Joinville (casal, amigos, praia, mãe e carro), Osasco (Wellington), loja, mãos.
import math, os, random
from mathutils import Vector, Matrix
from lib import *
from props import *
from veiculos import *
from cenas_gente import *
from cenas_gente2 import *


THIAGO_FOTO = dict(oculos=dict(cor="#1a1a1a", forma="retangular", espessura=1.8))


def thiago(**over):
    d = dict(THIAGO_FOTO); d.update(over)
    p = pessoa("thiago", **d)
    return p


# ------------------------------------------------------------------ sedã prata

def seda(loc=(0, 0, 0), giro=0.0, cor="#b9bdc3"):
    raiz = bpy.data.objects.new("seda", None); ligar(raiz); raiz.location = loc; raiz.rotation_euler = (0, 0, math.radians(giro))
    tinta = mat("prata", cor, rug=0.22, metal=0.7, coat=1.0)
    principled(tinta).inputs["Coat Roughness"].default_value = 0.02
    vidro = mat("vidro_carro", "#1a2028", rug=0.02, metal=0.2, coat=1.0)
    preto = mat("plast_preto", "#111214", rug=0.5)
    corpo = loft("carroceria", [(2.32, 0.34, 0.6, 0.62, 2.4), (2.2, 0.24, 0.72, 0.84, 3.2), (1.7, 0.2, 0.8, 0.9, 4.0), (1.0, 0.2, 0.86, 0.9, 4.0),
                                (-0.6, 0.2, 0.88, 0.9, 4.0), (-1.7, 0.22, 0.9, 0.89, 3.8), (-2.2, 0.26, 0.88, 0.82, 3.0), (-2.33, 0.34, 0.8, 0.7, 2.6)], tinta, n=32)
    for x in (1.38, -1.32):
        bpy.ops.mesh.primitive_cylinder_add(radius=0.37, depth=2.2, location=(x, 0, 0.32), rotation=(math.pi / 2, 0, 0))
        cort = bpy.context.active_object; cort.hide_render = True; cort.hide_viewport = True
        bo = corpo.modifiers.new("arco", "BOOLEAN"); bo.object = cort; bo.operation = "DIFFERENCE"
    corpo.parent = raiz
    vid = loft("vidros", [(1.15, 0.85, 0.88, 0.8, 4.0), (0.5, 0.85, 1.36, 0.7, 4.5), (-0.8, 0.86, 1.38, 0.7, 4.5), (-1.55, 0.87, 1.02, 0.74, 4.0), (-1.95, 0.88, 0.9, 0.78, 4.0)], vidro, n=28)
    vid.parent = raiz
    teto = loft("teto", [(0.62, 1.28, 1.37, 0.69, 4.0), (0.4, 1.33, 1.4, 0.71, 4.5), (-0.85, 1.34, 1.41, 0.71, 4.5), (-1.1, 1.26, 1.36, 0.71, 4.0)], tinta, n=24)
    teto.parent = raiz
    for s2 in (1, -1):
        tubo("coluna_a", [(1.12, s2 * 0.76, 0.88), (0.55, s2 * 0.69, 1.33)], 0.035, tinta, tipo="POLY").parent = raiz
        tubo("coluna_c", [(-1.85, s2 * 0.76, 0.9), (-1.0, s2 * 0.7, 1.34)], 0.07, tinta, tipo="POLY").parent = raiz
    for s in (1, -1):
        caixa("coluna_b", (0.08, 0.02, 0.48), (-0.12, s * 0.79, 1.1), preto, bevel=0.005, rot=(s * 0.2, 0, 0)).parent = raiz
        esfera("farol", 0.18, (2.16, s * 0.6, 0.66), mat("farol_c", "#dfe6ee", rug=0.03, coat=1.0), esc=(0.35, 1.0, 0.28)).parent = raiz
        esfera("lanterna_t", 0.18, (-2.24, s * 0.62, 0.74), mat("lanterna_c", "#8a0d12", rug=0.05, coat=1.0), esc=(0.3, 1.0, 0.25)).parent = raiz
        esfera("retrovisor", 0.09, (0.95, s * 0.98, 1.0), tinta, esc=(0.6, 1.0, 0.6)).parent = raiz
        for x in (0.25, -0.75):
            caixa("macaneta", (0.16, 0.02, 0.025), (x, s * 0.905, 0.82), mat("cromo_c", "#d0d4d8", rug=0.1, metal=1.0), bevel=0.008).parent = raiz
    caixa("grade", (0.06, 0.9, 0.16), (2.27, 0, 0.5), preto, bevel=0.02).parent = raiz
    caixa("placa_f", (0.02, 0.4, 0.13), (2.33, 0, 0.36), mat("placa", "#f2f2f2", rug=0.4), bevel=0.005).parent = raiz
    borr = mat_ruido("borracha_s", "#121212", "#1c1c1c", escala=300, rug=0.8, bump=0.2)
    aro = mat("aro_s", "#c4c8cc", rug=0.2, metal=1.0)
    for x in (1.38, -1.32):
        for s in (1, -1):
            b = bpy.data.objects.new("roda_s", None); ligar(b); b.parent = raiz
            b.location = (x, s * 0.76, 0.32); b.rotation_euler = (math.pi / 2, 0, 0)
            pneu("pneu_s", 0.2, 0.32, 0.21, borr).parent = b
            a = torno("aro_s", [(0.0, -0.09 * s), (0.19, -0.1 * s), (0.2, -0.08 * s)], (0, 0, 0), aro, segs=48); a.parent = b
            for k in range(5):
                ang = k * 2 * math.pi / 5
                caixa("raio_s", (0.15, 0.035, 0.02), (math.cos(ang) * 0.1, math.sin(ang) * 0.1, -0.095 * s), aro, bevel=0.006, rot=(0, 0, ang)).parent = b
    atualizar()
    return raiz


def casa_muro(y_muro=2.2):
    mur = mat_pbr("muro", "white_stucco", escala=1.0, tinta="#e9e2d2", nor=0.5)
    caixa("muro_e", (4.0, 0.15, 1.0), (-3.3, y_muro, 0.5), mur, bevel=0.01)
    caixa("muro_d", (4.0, 0.15, 1.0), (3.3, y_muro, 0.5), mur, bevel=0.01)
    for x in (-1.3, 1.3):
        caixa("pilar", (0.3, 0.3, 1.2), (x, y_muro, 0.6), mur, bevel=0.01)
    caixa("casa", (10, 6, 2.9), (0, y_muro + 4.5, 1.45), mat_pbr("fachada", "white_stucco", escala=1.0, tinta="#f1d9a8", nor=0.4), bevel=0)
    caixa("telhado", (10.6, 6.6, 0.25), (0, y_muro + 4.5, 3.0), mat_pbr("telha", "brick_wall_02", escala=1.0, tinta="#b0553a"), bevel=0.02, rot=(0.12, 0, 0))
    for x in (-2.5, 2.8):
        caixa("janela", (1.4, 0.06, 1.1), (x, y_muro + 1.48, 1.6), mat("vidro_casa", "#3a4450", rug=0.05, coat=1.0), bevel=0.01)
        caixa("janela_m", (1.5, 0.05, 1.2), (x, y_muro + 1.49, 1.6), mat("moldura_j", "#ffffff", rug=0.4), bevel=0.01)
    caixa("porta_casa", (1.0, 0.06, 2.1), (0.3, y_muro + 1.48, 1.05), mat_pbr("porta_mad", "oak_veneer_01", tinta="#8a5a3a"), bevel=0.01)
    ph("potted_plant_02", loc=(-1.0, y_muro + 1.0, 0))


@cena("rl_IMG-20260915-WA0012.jpg")
def sueli_carro():
    limpar(com_gente=True)
    hdri("stuttgart_suburbs", forca=1.0, rot=math.radians(40))
    chao(textura="brick_pavement_02", escala=0.5, fade=(8, 16), tam=40)
    casa_muro(2.4)
    seda((0.2, 0.6, 0), giro=-8)
    s = pessoa("sueli", sorriso=0.9, mais_roupa=[("toigo_long_full_skirt", "lisa", ["#3a4a6a"]), ("toigo_ballet_flats", "lisa", ["#2a2a2a"])])
    s.por((-2.45, -0.2, 0), giro=15)
    apontar(s, "upperarm_r", (-0.3, -0.5, -0.8))
    apontar(s, "lowerarm_r", (-0.15, -0.9, 0.45))
    apontar(s, "hand_r", (-0.1, -0.9, 0.45))
    fechar_mao(s, "r", curva=88, polegar=0)
    girar_local(s, "hand_r", 1, -90)
    t = thiago(roupa=[("elvs_crude_t-shirt_male", "lisa", ["#3a4a5a"])], mais_roupa=JEANS)
    t.por((2.75, -0.4, 0), giro=145)
    apontar(t, "thigh_l", (0.0, -0.35, -1.0)); apontar(t, "calf_l", (0.0, -0.05, -1.0))
    apontar(t, "thigh_r", (0.0, 0.25, -1.0)); apontar(t, "calf_r", (0.0, 0.4, -1.0))
    girar(t, "head", "Z", 30)
    t.rig.location.z += 0.01
    sol((50, 0, 210), energia=3.5, cor="#fff3e0", ang=2)
    camera((-0.5, -4.6, 1.5), (-0.4, 0.6, 0.95), lente=26, fstop=8.0, foco=(0.0, 0.2, 1.0), rolo=-2)
    render("rl_IMG-20260915-WA0012.jpg", 1280, 960)


# ------------------------------------------------------------------ casal na Oktoberfest e os três amigos

def bandeirolas(y, z0, larg=6, n=26, seed=0):
    azul = mat("band_azul", "#1d6fd0", rug=0.6)
    branco = mat("band_branca", "#f6f6f4", rug=0.6)
    fio = mat("fio_b", "#333333", rug=0.6)
    for fila, (yy, zz) in enumerate(((y, z0), (y + 1.2, z0 + 0.3), (y + 2.4, z0 + 0.1))):
        pts = []
        for k in range(n + 1):
            x = -larg / 2 + larg * k / n
            pts.append((x, yy, zz - 0.25 * math.sin(math.pi * k / n)))
        tubo("fio_band", pts, 0.002, fio, tipo="POLY")
        for k in range(n):
            a, b = pts[k], pts[k + 1]
            cx = (a[0] + b[0]) / 2
            m = azul if (k + fila) % 2 else branco
            malha("bandeirola", [(a[0] + 0.02, yy, a[2]), (b[0] - 0.02, yy, b[2]), (cx, yy, (a[2] + b[2]) / 2 - 0.2)], [(0, 1, 2)], m)


@cena("IMG_20261012_201544.jpg")
def oktoberfest():
    limpar(com_gente=True)
    hdri("warm_restaurant_night", forca=0.7, rot=math.radians(140))
    bandeirolas(1.2, 2.4)
    for k in range(18):
        x = random.Random(k).uniform(-3, 3)
        esfera("lampada", 0.03, (x, 2.0 + random.Random(k + 9).uniform(0, 2), 2.2 + random.Random(k + 5).uniform(-0.3, 0.3)), mat("lamp", "#ffd080", emis="#ffc060", forca=30))
    t = thiago(roupa=[("elvs_crude_t-shirt_male", "lisa", ["#141416"])], mais_roupa=JEANS)
    estampa_peito(t, tex("polvo"), larg=0.15, dz=-0.36)
    t.por((0.16, 0.0, 0), giro=-12)
    girar(t, "head", "Y", -6)
    j = pessoa("jessica", sorriso=1.0, sorriso_aberto=True, mais_roupa=JEANS)
    tiara_flores(j)
    chapeu_tirolês(j)
    j.por((-0.13, -0.03, 0.1), giro=10)
    girar(j, "head", "Y", 10)
    girar(j, "neck_01", "Y", 6)
    oj, ot = j.olhos(), t.olhos()
    for p, dx in ((j, 0.04), (t, -0.04)):
        o = p.olhos()
        mao = Vector((o.x + dx * 2.5, o.y - 0.22, o.z - 0.36))
        lado = "r" if p is j else "l"
        ik(p, lado, mao, polo=((-1 if lado == "r" else 1) * 0.6, 0.3, -1.0))
        fechar_mao(p, lado, curva=70, polegar=40)
        caneca_chope(tuple(mao + Vector((0.0, -0.03, -0.02))), olhar=(0, -0.6, 1.6))
    centro = (oj + ot) / 2
    cam = centro + Vector((0.08, -0.6, 0.12))
    luz("AREA", tuple(cam + Vector((0.6, 0.2, 0.6))), centro, energia=40, tam=0.8, cor="#ffcf8a")
    camera(tuple(cam), centro + Vector((-0.02, 0, -0.08)), lente=24, fstop=2.4, rolo=-7, foco=centro)
    render("IMG_20261012_201544.jpg", 1080, 1350, exposicao=0.4)


@cena("IMG_20261121_210233.jpg")
def tres_amigos_bolo():
    limpar(com_gente=True)
    hdri("lythwood_room", forca=0.7, rot=math.radians(-30))
    caixa("mesa_a", (1.6, 0.9, 0.04), (0, 0, 0.76), mat_pbr("mesa_a", "wood_table_001", escala=1.0, tinta="#b8a48c"), bevel=0.004)
    bolo = ph("strawberry_chocolate_cake", loc=(0.0, -0.05, 0.78))
    assentar(bolo, 0.78)
    for k in range(3):
        cilindro("vela", 0.004, 0.07, (-0.04 + k * 0.04, -0.05, limites(bolo)[1].z + 0.03), mat("vela", "#f2c6d8", rug=0.4))
    j = pessoa("jessica", sorriso=0.9, sorriso_aberto=True, mais_roupa=JEANS)
    l = pessoa("luana", sorriso=0.9, sorriso_aberto=True, mais_roupa=JEANS)
    t = thiago(mais_roupa=JEANS, sorriso=0.1)
    j.por((-0.42, 0.62, 0), giro=8)
    l.por((0.02, 0.66, 0), giro=0)
    t.por((0.46, 0.6, 0), giro=-10)
    girar(t, "neck_01", "X", 14)
    girar(t, "head", "X", 18)
    cel = celular_tela((0, 0, 0), tex("discordia_zoom"), forca=1.2, nome="cel_t")
    m = Vector((0.42, 0.36, 0.86))
    ik(t, "l", m + Vector((0.05, 0.02, -0.02)), polo=(0.6, 0.2, -1.0))
    ik(t, "r", m + Vector((-0.05, 0.02, -0.02)), polo=(-0.6, 0.2, -1.0))
    fechar_mao(t, "l", curva=50, polegar=20); fechar_mao(t, "r", curva=50, polegar=20)
    cel.location = m; cel.rotation_euler = (math.radians(55), 0, math.radians(180))
    girar(j, "upperarm_l", "Y", -8)
    luz("AREA", (0.2, -1.2, 2.0), (0, 0.5, 1.3), energia=160, tam=1.2, cor="#ffe6c4")
    camera((0.03, -0.95, 1.5), (0.02, 0.6, 1.22), lente=28, fstop=4.0, foco=(0.0, 0.6, 1.5))
    render("IMG_20261121_210233.jpg", 1080, 1080, exposicao=0.2)


# ------------------------------------------------------------------ praia (pés) e corrida (relógio)

@cena("IMG_20260118_163010.jpg")
def pes_praia():
    limpar(com_gente=True)
    hdri("fish_hoek_beach", forca=1.0, rot=math.radians(-100))
    areia = mat_pbr("areia_p", "coast_sand_01", escala=0.6, proj="FLAT", tinta="#e8dcc6")
    chao(m=areia, tam=60, fade=(8, 20))
    t = thiago(oculos=None, roupa=[("elvs_crude_t-shirt_male", "lisa", ["#3a5a7a"]), ("cortu_jeans_shorts", "tinta", ["#6a8ab0"])])
    j = pessoa("jessica", roupa=[("joepal_crude_t-shirt_female", "lisa", ["#f2b8c6"]), ("cortu_jeans_shorts", "tinta", ["#c9d6e6"])])
    for p, x in ((t, 0.3), (j, -0.3)):
        for lado, s in (("l", 1), ("r", -1)):
            apontar(p, "thigh_" + lado, (s * 0.06, -1.0, -0.02))
            apontar(p, "calf_" + lado, (s * 0.05, -1.0, -0.05))
            apontar(p, "foot_" + lado, (s * 0.15, -0.3, 1.0))
        apontar(p, "spine_01", (0, 0.5, 1.0))
        z = -p.rig.pose.bones["thigh_l"].head.z + 0.09
        p.por((x, 0.0, z), giro=0)
    sol((14, 0, 245), energia=3.0, cor="#ffb878", ang=2)
    camera((0.0, -0.22, 0.5), (0.0, -2.4, -0.05), lente=24, fstop=8.0, foco=(0, -0.9, 0.1))
    render("IMG_20260118_163010.jpg", 1080, 1080)


def relogio_pulso(p, lado="l"):
    pb = p.rig.pose.bones["hand_" + lado]
    atualizar()
    M = p.rig.matrix_world @ pb.matrix
    al = M.to_3x3().col[1].normalized()
    pulso = p.rig.matrix_world @ pb.head - al * 0.035
    up = Vector((0, 0, 1)); x = al; zz = (up - x * up.dot(x)).normalized(); y = zz.cross(x)
    rot = Matrix((x, y, zz)).transposed().to_euler()
    caixa_m = mat("relogio_caixa", "#1a1a1c", rug=0.3, metal=0.4)
    raiz = bpy.data.objects.new("relogio", None); ligar(raiz); raiz.location = pulso; raiz.rotation_euler = rot
    c = cilindro("rel_caixa", 0.022, 0.012, (0, 0, 0.03), caixa_m, bevel=0.003); c.parent = raiz
    f = plano("rel_tela", 0.034, 0.034, (0, 0, 0.0365), (0, 0, 0), mat_tela("rel_tela", tex("relogio_corrida"), 1.5))
    f.rotation_euler = (-math.pi / 2, 0, -math.pi / 2); f.parent = raiz
    pul = torno("pulseira", [(0.032, -0.012), (0.034, 0.0), (0.032, 0.012)], (0, 0, 0), mat("pulseira", "#ff6a00", rug=0.6), segs=48, rot=(0, math.pi / 2, 0))
    pul.scale = (1.0, 0.8, 1.15); pul.parent = raiz
    prender(raiz, p.rig, "lowerarm_" + lado)
    return raiz


@cena("IMG_20261108_064512.jpg")
def relogio_tenis():
    limpar(com_gente=True)
    hdri("urban_street_01", forca=0.6, rot=math.radians(20))
    chao(textura="brick_pavement_02", escala=0.7, fade=(6, 14), tam=40, rug_mult=0.35)
    l = pessoa("luana", roupa=[("female_sportsuit01", "lisa", ["#2a2f3a"]), ("shoes06", "lisa", ["#e8e8ea"])])
    l.por((0, 0, 0), giro=0)
    o = l.olhos()
    ik(l, "l", (0.02, -0.3, 1.22), polo=(0.6, 0.4, -0.6), mao=(-0.6, -0.4, 0.0))
    ik(l, "r", (-0.22, 0.05, 0.9), polo=(-0.6, 0.4, -1.0))
    fechar_mao(l, "l", curva=60, polegar=30)
    relogio_pulso(l, "l")
    luz("AREA", (0.6, -1.0, 2.6), (0, 0, 0.5), energia=120, tam=2.0, cor="#e8eeff")
    camera((o.x + 0.02, o.y - 0.12, o.z - 0.02), (0.0, -0.36, 0.0), lente=26, fstop=4.0, foco=(0.02, -0.3, 1.2))
    render("IMG_20261108_064512.jpg", 1080, 1350)


# ------------------------------------------------------------------ Wellington: churrasco, datacenter, janela

def churrasqueira(loc):
    x, y, z = loc
    tij = mat_pbr("tijolo_ch", "red_brick_03", escala=1.2)
    caixa("ch_base", (1.2, 0.6, 0.9), (x, y, 0.45), tij, bevel=0.01)
    caixa("ch_lado_e", (0.15, 0.6, 0.55), (x - 0.53, y, 1.17), tij, bevel=0.01)
    caixa("ch_lado_d", (0.15, 0.6, 0.55), (x + 0.53, y, 1.17), tij, bevel=0.01)
    caixa("ch_fundo", (1.2, 0.12, 0.55), (x, y + 0.24, 1.17), tij, bevel=0.01)
    caixa("ch_coifa", (1.25, 0.65, 0.45), (x, y + 0.02, 1.68), tij, bevel=0.01, rot=(0.0, 0, 0))
    caixa("ch_chamine", (0.4, 0.4, 0.9), (x, y + 0.1, 2.3), tij, bevel=0.01)
    br = mat_ruido("brasa", "#141010", "#3a1a10", escala=30, rug=0.95, bump=0.8)
    principled(br).inputs["Emission Color"].default_value = C("#ff5a10")
    principled(br).inputs["Emission Strength"].default_value = 0.6
    caixa("brasa", (0.9, 0.42, 0.06), (x, y, 0.93), br, bevel=0.01)
    luz("AREA", (x, y, 0.98), (x, y, 2), energia=10, tam=0.8, cor="#ff6a20")
    grelha = mat("grelha", "#3a3a3c", rug=0.4, metal=0.9)
    for k in range(14):
        tubo("grelha", [(x - 0.45, y - 0.22 + k * 0.034, 1.12), (x + 0.45, y - 0.22 + k * 0.034, 1.12)], 0.003, grelha, tipo="POLY")
    carne = mat_ruido("picanha", "#6a1e12", "#9a3a22", escala=60, rug=0.45, bump=0.4)
    gordura = mat_ruido("gordura", "#e8d2a8", "#c99a5a", escala=80, rug=0.4, bump=0.3)
    for k in range(4):
        cx = x - 0.3 + k * 0.17
        caixa("picanha", (0.13, 0.22, 0.04), (cx, y - 0.02, 1.145), carne, bevel=0.012, segs=3, rot=(0, 0, 0.1 * k))
        caixa("gordura", (0.13, 0.04, 0.045), (cx + 0.004 * k, y - 0.13, 1.147), gordura, bevel=0.012, segs=3, rot=(0, 0, 0.1 * k))


@cena("IMG_20260705_153300.jpg")
def churrasco():
    limpar(com_gente=True)
    hdri("suburban_garden", forca=1.0, rot=math.radians(60))
    chao(textura="concrete_floor_02", escala=0.6, fade=(5, 12), tam=40)
    churrasqueira((0.2, 0.6, 0))
    c = pessoa("kaique", sufixo="_crianca", anos=8, peso=0.45, alt=0.3, sorriso=0.8, cabelo="short02", bone="#0f6b2f",
               roupa=[("elvs_crude_t-shirt_male", "lisa", ["#f4f4f4"])], mais_roupa=[("cortu_jeans_shorts", "tinta", ["#3a4a6a"])])
    R = retratos()
    if "bone" in R and not any(o.name.startswith("bone") for o in c.objs):
        antes = set(bpy.data.objects)
        R["bone"](c.md, "#0f6b2f", next((o for o in c.objs if o.name.startswith("cabelo")), None), c.base)
        for o in novos_desde(antes):
            prender(o, c.rig, "head")
    c.por((0.95, 0.05, 0), giro=-35)
    o = arm(c, c.olhos())
    alvo = c.mundo(o + Vector((-0.08, -0.22, -0.2)))
    ik(c, "r", alvo, polo=(-0.6, 0.3, -1.0))
    fechar_mao(c, "r", curva=60, polegar=30)
    pao = esfera("pao_alho", 0.05, tuple(alvo + Vector((0.0, -0.05, 0.05))), mat_ruido("pao", "#c88a3a", "#e8c070", escala=80, rug=0.7, bump=0.4), esc=(0.6, 0.6, 1.6))
    pao.rotation_euler = (0.3, 0.2, 0)
    for k in range(8):
        esfera("ervas", 0.004, tuple(alvo + Vector((0.02 * math.cos(k), -0.08, 0.05 + 0.01 * k))), mat("erva", "#3a6a2a", rug=0.7))
    sol((50, 0, 120), energia=3.5, cor="#fff3e0", ang=2)
    camera((0.15, -0.75, 1.62), (0.35, 0.5, 1.05), lente=24, fstop=2.8, foco=(0.2, 0.55, 1.14))
    render("IMG_20260705_153300.jpg", 1080, 1080)


def rack(loc, giro=0.0):
    raiz = bpy.data.objects.new("rack", None); ligar(raiz); raiz.location = loc; raiz.rotation_euler = (0, 0, math.radians(giro))
    caixa("rack_corpo", (0.6, 1.0, 2.0), (0, 0, 1.0), mat("rack_preto", "#101113", rug=0.45, metal=0.5), bevel=0.01).parent = raiz
    fr = plano("rack_frente", 0.54, 1.9, (0, -0.505, 1.0), (0, 0, 0), mat_img("servidores", tex("servidor_frente"), rug=0.4, emis=1.2))
    fr.parent = raiz
    return raiz


def datacenter():
    mundo_cor("#05070a", 0.05)
    piso = mat_pbr("piso_dc", "anti_slip_concrete" if False else "concrete_floor_02", escala=0.6, proj="FLAT", tinta="#9aa0a8", rug_mult=0.5)
    chao(m=piso, tam=20)
    for k in range(9):
        y = -1 + k * 0.62
        rack((-0.95, y, 0), giro=-90)
        rack((0.95, y, 0), giro=90)
    plano("teto_dc", 3, 12, (0, 3, 2.8), (math.pi / 2, 0, 0), mat("teto_dc", "#2a2d33", rug=0.8))
    for k in range(6):
        caixa("led_teto", (0.08, 1.2, 0.02), (0, -0.5 + k * 1.2, 2.78), mat("led_t", "#ffffff", emis="#dbe8ff", forca=6), bevel=0.003)
        luz("AREA", (0, -0.5 + k * 1.2, 2.7), (0, -0.5 + k * 1.2, 0), energia=90, tam=1.0, cor="#dbe8ff", forma="RECTANGLE", tam_y=0.1)


@cena("IMG_20260327_235511.jpg")
def selfie_datacenter():
    limpar(com_gente=True)
    datacenter()
    w = pessoa("wellington", cracha="#1f5fbf", sorriso=0.35)
    cracha_textura(w, None, cor_fita="#1f5fbf")
    w.por((0.1, 0.2, 0), giro=190)
    o = w.olhos()
    cam = o + Vector((0.1, -0.5, 0.1)) if False else o + Vector((-0.12, -0.48, 0.08))
    cam = Vector((o.x - 0.1, o.y + 0.48, o.z + 0.08))
    luz("AREA", tuple(cam + Vector((0, 0.05, 0.3))), o, energia=4, tam=0.5, cor="#eef4ff")
    camera(tuple(cam + Vector((0, 0.1, 0.0))), o + Vector((0.0, 0, -0.14)), lente=24, fstop=2.4, rolo=-5, foco=o)
    render("IMG_20260327_235511.jpg", 1080, 1350, exposicao=-0.1)


@cena("IMG_20261102_203012.jpg")
def janela_osasco():
    limpar(com_gente=True)
    hdri("rooftop_night", forca=0.8, rot=math.radians(60))
    chao(m=mat_pbr("piso_ap", "laminate_floor_02", escala=0.5, proj="FLAT"), tam=10)
    mp = mat_pbr("parede_ap", "painted_plaster_wall", escala=1.3, tinta="#d8d2c6", nor=0.3)
    caixa("parede_jan_e", (1.5, 0.15, 2.7), (-1.55, 1.2, 1.35), mp, bevel=0)
    caixa("parede_jan_d", (1.5, 0.15, 2.7), (1.55, 1.2, 1.35), mp, bevel=0)
    caixa("parede_jan_b", (1.6, 0.15, 0.9), (0, 1.2, 0.45), mp, bevel=0)
    caixa("parede_jan_t", (1.6, 0.15, 0.4), (0, 1.2, 2.5), mp, bevel=0)
    alum = mat("alum_jan", "#c8ccd0", rug=0.3, metal=0.9)
    for x in (-0.79, 0.0, 0.79):
        caixa("caixilho_j", (0.04, 0.06, 1.4), (x, 1.2, 1.6), alum, bevel=0.004)
    for z in (0.92, 2.28):
        caixa("caixilho_h", (1.6, 0.06, 0.04), (0, 1.2, z), alum, bevel=0.004)
    caixa("vidro_j", (1.56, 0.01, 1.34), (0, 1.22, 1.6), mat_vidro("vidro_j", ior=1.5), bevel=0)
    w = pessoa("wellington", roupa=[("toigo_fisherman_sweater", "lisa", ["#3a3f48"])], mais_roupa=JEANS)
    w.por((0.1, 0.55, 0), giro=180)
    o = w.olhos()
    ik(w, "r", (0.1 - 0.12, 0.38, 1.22), polo=(-0.8, -0.3, -1.0))
    fechar_mao(w, "r", curva=55, polegar=25)
    xic = torno("xicara", [(0, 0), (0.03, 0), (0.042, 0.04), (0.045, 0.07), (0.04, 0.07), (0.036, 0.04), (0, 0.01)], (0.1 - 0.13, 0.32, 1.2), mat("xic", "#f2efe8", rug=0.2, coat=0.4), segs=48)
    luz("POINT", (-1.2, -1.2, 1.6), energia=25, cor="#ffc888", sombra_macia=0.2)
    camera((0.45, -0.85, 1.55), (0.05, 1.2, 1.5), lente=26, fstop=4.0, foco=(0.1, 0.55, 1.4))
    render("IMG_20261102_203012.jpg", 1080, 1350, exposicao=0.4)


# ------------------------------------------------------------------ loja MegaLar, banco de imagens

@cena("IMG_20261126_185012.jpg")
def equipe_loja():
    limpar(com_gente=True)
    hdri("gear_store", forca=0.9, rot=math.radians(0))
    chao(m=mat_pbr("piso_loja2", "concrete_floor_02", escala=0.6, proj="FLAT", rug_mult=0.5), tam=30, fade=(5, 10))
    cx = mat_img("caixa_vent", tex("caixa_ventilador"), rug=0.7, escala=(2.2, 2.2, 1))
    rnd = random.Random(2)
    for c in range(8):
        for r in range(4):
            caixa("caixa_v", (0.45, 0.45, 0.45), (-1.8 + c * 0.47 + rnd.uniform(-0.02, 0.02), 1.1 + rnd.uniform(-0.03, 0.03), 0.225 + r * 0.455), cx, bevel=0.004, rot=(0, 0, rnd.uniform(-0.04, 0.04)))
    laranja = [("namuhekam_male_polo_shirt", "lisa", ["#f26a1b"])]
    gente = [pessoa("marcos", sorriso=0.9, sorriso_aberto=True, mais_roupa=PRETO_CALCA, roupa=laranja),
             pessoa("nelson", sufixo="_e1", anos=30, peso=0.45, sorriso=0.8, cabelo="short04", mais_roupa=PRETO_CALCA, roupa=laranja),
             pessoa("bruna", sufixo="_e2", anos=24, sorriso=0.8, cabelo="ponytail01", mais_roupa=PRETO_CALCA, roupa=[("toigo_basic_tucked_t-shirt", "lisa", ["#f26a1b"])]),
             pessoa("rafa", sufixo="_e3", anos=40, sorriso=0.6, oculos=None, mais_roupa=PRETO_CALCA, roupa=laranja)]
    for k, p in enumerate(gente):
        estampa_peito(p, tex("logo_megalar"), larg=0.1, dz=-0.3)
        bracos_naturais(p, seed=k)
    # Marcos e a colega com os braços cruzados; um com a mão no ombro do outro
    for p in (gente[0], gente[2]):
        md = p.md
        peito = Vector((0, md["frente"], md["zolho"] - 0.36))
        ik(p, "r", p.mundo(peito + Vector((0.11, -0.08, 0.0))), polo=(-0.8, 0.2, -1.0))
        ik(p, "l", p.mundo(peito + Vector((-0.11, -0.1, -0.03))), polo=(0.8, 0.2, -1.0))
        fechar_mao(p, "r", curva=40, polegar=20); fechar_mao(p, "l", curva=40, polegar=20)
    pos = [(0.0, 0.15, 0), (-0.62, 0.3, 8), (0.6, 0.28, -8), (1.15, 0.4, -14)]
    for p, (x, y, g) in zip(gente, pos):
        p.por((x, y, 0), giro=g)
    girar(gente[1], "head", "Z", 6); girar(gente[3], "head", "Z", -8)
    luz("AREA", (0.5, -2.2, 2.6), (0, 0.3, 1.2), energia=380, tam=2.4, cor="#fff4e6")
    camera((0.27, -2.6, 1.5), (0.27, 0.4, 1.38), lente=42, fstop=4.0, foco=(0.2, 0.2, 1.5))
    render("IMG_20261126_185012.jpg", 1080, 1080)


@cena("stock_hacker_capuz.jpg")
def hacker_capuz():
    limpar(com_gente=True)
    mundo_cor("#000000", 0.0)
    chao(m=mat("chao_preto", "#0a0a0a", rug=0.6), tam=20)
    h = pessoa("kaique", sufixo="_hacker", roupa=[("toigo_fisherman_sweater", "lisa", ["#0c0c0e"])], sorriso=0.0, cabelo=None)
    capuz_cabeca(h)
    mascara_caveira(h)
    h.por((0, 0, 0), giro=0)
    ik(h, "l", (0.2, -0.45, 0.98), polo=(0.6, 0.3, -1.0)); ik(h, "r", (-0.2, -0.45, 0.98), polo=(-0.6, 0.3, -1.0))
    fechar_mao(h, "l", curva=30); fechar_mao(h, "r", curva=30)
    caixa("mesa_h", (1.4, 0.7, 0.04), (0, -0.62, 0.95), mat("mesa_h", "#0d0d0f", rug=0.4), bevel=0.003)
    caixa("mesa_tras", (1.6, 0.5, 0.04), (0.3, 0.6, 0.95), mat("mesa_t", "#0d0d0f", rug=0.4), bevel=0.003)
    info = monitor(tex("codigo_verde"), (0.3, 0.55, 0.97), giro=0, forca=2.5, nome="mon_h", larg=1.1, alt=0.62)
    luz("AREA", (0.0, -0.75, 0.95), h.olhos(), energia=12, tam=0.3, cor="#30ff70")
    luz("AREA", (0.3, -0.75, 1.3), h.olhos(), energia=25, tam=0.5, cor="#30ff70")
    luz("AREA", (-0.3, -0.9, 1.6), h.olhos(), energia=6, tam=0.3, cor="#e8fff0")
    luz("AREA", (-0.8, 0.8, 2.0), h.olhos(), energia=120, tam=0.4, cor="#3060ff")
    teclado((-0.2, -0.45, 0.97), giro=180, cor_tecla="#151517", cor_destaque="#151517", legendas=False)
    camera((-0.3, -1.6, 1.4), (0.05, 0.0, 1.3), lente=32, fstop=2.8, foco=h.olhos())
    render("stock_hacker_capuz.jpg", 1080, 1080, exposicao=0.3)


# ------------------------------------------------------------------ Rostolivro: pavê, perfil da Priscila

@cena("rl_IMG-20261101-WA0003.jpg")
def pave():
    limpar(com_gente=True)
    hdri("lythwood_room", forca=0.8, rot=math.radians(80))
    caixa("mesa_pv", (1.6, 1.0, 0.04), (0, 0.2, 0.76), mat_pbr("mesa_pv", "wood_table_001", escala=1.0, tinta="#a89070"), bevel=0.004)
    cro = plano("croche", 1.1, 0.8, (0, 0.05, 0.7805), (0, 0, 0), mat_img("croche", tex("croche"), rug=0.9, alfa=True, escala=(4, 3, 1)))
    cro.rotation_euler = (-math.pi / 2, 0, 0)
    vidro = mat_vidro("refratario", ior=1.5)
    W, D, H = 0.32, 0.22, 0.07
    travessa = caixa("travessa", (W, D, H), (0, 0.0, 0.78 + H / 2), vidro, bevel=0.012, segs=4)
    camadas = [(0.014, mat_ruido("biscoito", "#c89a5a", "#a8783a", escala=60, rug=0.7, bump=0.3)), (0.016, mat_ruido("creme_pv", "#f4ead2", "#e8d8b0", escala=40, rug=0.4)),
               (0.012, mat_ruido("biscoito2", "#c89a5a", "#a8783a", escala=60, rug=0.7, bump=0.3)), (0.018, mat_ruido("choc_pv", "#3a1a0a", "#5a2a12", escala=50, rug=0.3, bump=0.1))]
    z = 0.78 + 0.004
    for e, m in camadas:
        caixa("camada_pv", (W - 0.008, D - 0.008, e), (0, 0, z + e / 2), m, bevel=0.006, segs=3)
        z += e
    rnd = random.Random(3)
    choc = mat("raspas", "#2a1206", rug=0.5)
    bm = bmesh.new()
    for k in range(260):
        x, y = rnd.uniform(-W / 2 + 0.01, W / 2 - 0.01), rnd.uniform(-D / 2 + 0.01, D / 2 - 0.01)
        mt = Matrix.Translation((x, y, z + 0.001)) @ Matrix.Rotation(rnd.uniform(0, 6), 4, "Z") @ Matrix.Diagonal((1, 0.25, 0.15, 1))
        bmesh.ops.create_icosphere(bm, subdivisions=1, radius=0.005, matrix=mt)
    me = bpy.data.meshes.new("raspas"); bm.to_mesh(me); bm.free()
    ob = ligar(bpy.data.objects.new("raspas", me)); me.materials.append(choc)
    c = pessoa("kaique", sufixo="_crianca2", anos=10, peso=0.4, alt=0.32, sorriso=0.0, cabelo="short04", roupa=[("elvs_crude_t-shirt_male", "lisa", ["#e2a72e"])])
    expressao(c, "mouth-compression", 0.5)
    olhos_para_cima(c, 24)
    c.por((0.35, 1.25, 0), giro=-15)
    luz("AREA", (-0.6, -0.8, 1.8), (0, 0, 0.8), energia=140, tam=1.2, cor="#fff0dc")
    camera((0.05, -0.38, 1.02), (0.02, 0.4, 0.86), lente=26, fstop=2.2, foco=(0, 0.0, 0.86))
    render("rl_IMG-20261101-WA0003.jpg", 1280, 960)


@cena("rl_perfil_novo_pri.jpg")
def perfil_priscila():
    limpar(com_gente=True)
    hdri("small_empty_room_1", forca=1.2, rot=0)
    parede((0, 1.6, 1.4), 6, 2.8, m=mat_pbr("parede_aula", "painted_plaster_wall", escala=1.2, tinta="#e8e2c8", nor=0.3))
    caixa("quadro_moldura", (2.6, 0.04, 1.2), (-0.3, 1.57, 1.55), mat_pbr("mold_q", "oak_veneer_01"), bevel=0.005)
    plano_img("quadro", tex("quadro_aula"), 2.5, (-0.3, 1.545, 1.55), (0, 0, 0), alfa=False, rug=0.9)
    chao(m=mat_pbr("piso_aula", "plank_flooring_02", escala=0.6, proj="FLAT"), tam=12)
    for k, x in enumerate((-1.2, 0.9)):
        ph("SchoolDesk_01", loc=(x, -0.2 + 0.3 * k, 0), rot=(0, 0, math.radians(180)))
    p = pessoa("priscila", sorriso=0.85, sorriso_aberto=True, roupa=[("toigo_basic_tucked_t-shirt", "lisa", ["#7a8fb0"])])
    p.por((0.25, 0.6, 0), giro=-8)
    luz("AREA", (-1.5, -1.0, 2.2), p.olhos(), energia=160, tam=1.6, cor="#fff6ea")
    o = p.olhos()
    camera((o.x - 0.1, o.y - 0.95, o.z - 0.02), (o.x - 0.22, o.y, o.z - 0.1), lente=35, fstop=2.8, foco=o)
    render("rl_perfil_novo_pri.jpg", 1280, 960)


# ------------------------------------------------------------------ mãos: notificações, clipe, luvas

@cena("IMG_20261127_211000.jpg")
def notificacoes_hacker():
    limpar(com_gente=True)
    hdri("lythwood_room", forca=0.5, rot=0)
    caixa("sofa_bracos", (1.2, 0.8, 0.3), (0, 0.1, 0.45), mat_ruido("sofa", "#5a4a3a", "#6a5a48", escala=200, rug=0.9, bump=0.2), bevel=0.06, segs=4)
    d = pessoa("debora")
    d.por((0, 0.6, 0), giro=0)
    centro = Vector((0.06, 0.28, 1.08))
    cel = celular_tela(tuple(centro), tex("notif_hacker"), rot=(math.radians(-35), 0, math.radians(180)), forca=1.6)
    atualizar()
    Mc = cel.matrix_world.to_3x3()
    normal = Mc.col[2].normalized(); cima = -Mc.col[1].normalized()
    ik(d, "l", centro - normal * 0.03 - cima * 0.07 + Vector((0.02, 0, 0)), polo=(0.6, 0.2, -1.0), mao=tuple(cima))
    girar_local(d, "hand_l", 1, -60)
    fechar_mao(d, "l", curva=70, polegar=10, por_dedo={"index": 60, "middle": 70, "ring": 75, "pinky": 80})
    unhas(d, "l")
    luz("AREA", (0.5, -0.4, 2.0), tuple(centro), energia=40, tam=1.0, cor="#ffe8cc")
    cam = centro + normal * 0.25
    camera(tuple(cam), tuple(centro), lente=26, fstop=4.0, foco=tuple(centro), rolo=4)
    render("IMG_20261127_211000.jpg", 1080, 1350, exposicao=0.2)


def impressora(loc):
    x, y, z = loc
    cinza = mat("impr", "#d8d8d4", rug=0.45)
    escuro = mat("impr_esc", "#2a2b2e", rug=0.5)
    caixa("impr_corpo", (0.42, 0.38, 0.28), (x, y, z + 0.14), cinza, bevel=0.012)
    caixa("impr_cavidade", (0.36, 0.2, 0.2), (x, y - 0.1, z + 0.14), escuro, bevel=0.005)
    caixa("toner", (0.32, 0.1, 0.08), (x, y - 0.12, z + 0.16), mat("toner", "#141414", rug=0.4), bevel=0.01)
    caixa("toner_alca", (0.08, 0.02, 0.03), (x, y - 0.18, z + 0.2), mat("alca_toner", "#e2752a", rug=0.4), bevel=0.005)
    caixa("impr_tampa", (0.4, 0.22, 0.015), (x, y - 0.3, z + 0.09), cinza, bevel=0.005, rot=(math.radians(-10), 0, 0))
    caixa("papel_saida", (0.21, 0.28, 0.01), (x, y + 0.02, z + 0.29), mat("papel_i", "#f7f7f4", rug=0.9), bevel=0.002)
    caixa("painel_impr", (0.1, 0.05, 0.02), (x + 0.15, y - 0.17, z + 0.27), escuro, bevel=0.005)


@cena("IMG-20261008-WA0004.jpg")
def clipe_impressora():
    limpar(com_gente=True)
    hdri("unfinished_office", forca=0.9, rot=0)
    caixa("mesa_i", (1.4, 0.7, 0.04), (0, 0.35, 0.72), mat_ruido("mdf_i", "#c8c4bc", "#bdb8ae", escala=40, rug=0.5), bevel=0.003)
    impressora((0, 0.35, 0.74))
    n = pessoa("nelson", mais_roupa=PRETO_CALCA)
    n.por((0.2, -0.55, 0), giro=0)
    mao = Vector((0.06, -0.02, 1.0))
    ik(n, "r", mao, polo=(-0.6, 0.3, -1.0), mao=(-0.2, 1.0, 0.25))
    fechar_mao(n, "r", curva=80, polegar=35, por_dedo={"index": 45})
    atualizar()
    ti = n.rig.matrix_world @ n.rig.pose.bones["index_03_r"].tail
    tt = n.rig.matrix_world @ n.rig.pose.bones["thumb_03_r"].tail
    c = (ti + tt) / 2 + Vector((0.0, -0.012, 0.015))
    arame = mat("clipe", "#c8ccd2", rug=0.2, metal=1.0)
    pts = [(c.x - 0.012, c.y, c.z + 0.002), (c.x + 0.01, c.y - 0.002, c.z + 0.006), (c.x + 0.016, c.y + 0.004, c.z + 0.016), (c.x - 0.004, c.y + 0.006, c.z + 0.024),
           (c.x - 0.014, c.y - 0.004, c.z + 0.03), (c.x + 0.006, c.y - 0.006, c.z + 0.04), (c.x + 0.012, c.y + 0.004, c.z + 0.032)]
    tubo("clipe", [(x + (x - c.x) * 0.6, y + (y - c.y) * 0.6, z + (z - c.z) * 0.6) for x, y, z in pts], 0.001, arame, tipo="POLY")
    luz("AREA", (0.6, -0.9, 2.0), tuple(c), energia=60, tam=1.0, cor="#f4f6ff")
    camera((c.x - 0.2, c.y - 0.16, c.z + 0.05), (c.x + 0.02, c.y + 0.15, c.z - 0.03), lente=26, fstop=2.8, foco=tuple(c))
    render("IMG-20261008-WA0004.jpg", 1280, 960, exposicao=0.2)


@cena("VID_20261005_160021.mp4")
def luvas_brigadeiro():
    limpar(com_gente=True)
    hdri("kiara_interior", forca=0.8, rot=math.radians(60))
    caixa("bancada_gr", (1.6, 0.7, 0.04), (0, 0.0, 0.9), mat_pbr("granito_esc", "granite_tile", escala=1.0, tinta="#3a3a3a", rug_mult=0.4), bevel=0.003)
    j = pessoa("jessica", roupa=[("toigo_fisherman_sweater", "lisa", ["#f2b8c6"])])
    luvas(j)
    j.por((0, 0.55, 0), giro=0)
    ik(j, "l", (0.05, 0.1, 0.97), polo=(0.6, 0.3, -1.0), mao=(-0.3, -1.0, 0.0))
    girar_local(j, "hand_l", 1, 80)
    ik(j, "r", (-0.04, 0.1, 1.02), polo=(-0.6, 0.3, -1.0), mao=(0.3, -1.0, -0.1))
    girar_local(j, "hand_r", 1, 80)
    fechar_mao(j, "l", curva=35, polegar=20); fechar_mao(j, "r", curva=35, polegar=20)
    verde = mat_ruido("brig_verde", "#6a8a2a", "#8aaa3a", escala=200, rug=0.5, bump=0.2)
    ouro = mat("forminha_ouro", "#c9a24a", rug=0.3, metal=0.8)
    esfera("bola_mao", 0.013, (0.0, 0.0, 0.985), verde)
    for k in range(6):
        for r in range(2):
            brigadeiro((-0.25 + k * 0.05, -0.18 + r * 0.05, 0.92), verde, ouro, r=0.012, seed=k + r * 7)
    tigela = torno("tigela", [(0, 0), (0.06, 0), (0.1, 0.06), (0.105, 0.065), (0.095, 0.065), (0.055, 0.008), (0, 0.008)], (0.25, -0.1, 0.92), mat("tigela", "#f4f2ee", rug=0.2, coat=0.5), segs=48)
    cilindro("massa_verde", 0.085, 0.02, (0.25, -0.1, 0.96), verde)
    luz("AREA", (0.0, -0.3, 1.9), (0, 0, 0.95), energia=160, tam=1.0, cor="#fff2e0")
    camera((0.0, -0.12, 1.5), (0.0, 0.0, 0.92), lente=26, fstop=4.0, foco=(0, 0.02, 0.98))
    render("VID_20261005_160021.mp4", 1080, 1920)


# ------------------------------------------------------------------ Fernando no carro

@cena("VID_20261127_130002.mp4")
def fernando_carro():
    limpar(com_gente=True)
    hdri("yaris_interior_garage", forca=1.0, rot=math.radians(180))
    f = pessoa("fernando", oculos=dict(cor="#111111", forma="retangular", espessura=1.4), sorriso=0.6, sorriso_aberto=True, mais_roupa=PRETO_CALCA)
    lentes_escuras(f)
    sentar(f, joelho=100)
    zp = altura_pes(f)
    f.por((0, 0, -zp + 0.12), giro=0)
    caixa("banco_carro", (0.55, 0.15, 0.7), (0, 0.18, 1.05), mat_ruido("banco_c", "#2a2a2c", "#333336", escala=300, rug=0.8, bump=0.2), bevel=0.06, segs=4, rot=(math.radians(-12), 0, 0))
    caixa("encosto_cab", (0.28, 0.12, 0.22), (0, 0.22, f.olhos().z + 0.02), mat_ruido("banco_c2", "#2a2a2c", "#333336", escala=300, rug=0.8, bump=0.2), bevel=0.05, segs=4)
    md = f.md
    o = f.olhos()
    tubo("cinto", [(o.x - 0.2, o.y + 0.1, o.z - 0.12), (o.x - 0.05, o.y - 0.12, o.z - 0.35), (o.x + 0.18, o.y - 0.1, o.z - 0.6)], 0.012, mat("cinto", "#151515", rug=0.7))
    ik(f, "r", (o.x - 0.3, o.y - 0.25, o.z + 0.05), polo=(-0.8, 0.0, -1.0), mao=(-0.3, -0.2, 1.0))
    fechar_mao(f, "r", curva=85, polegar=35, por_dedo={"index": 0})
    luz("AREA", (0.3, -0.8, 1.6), tuple(o), energia=50, tam=0.8, cor="#f4f6ff")
    camera((o.x + 0.08, o.y - 0.7, o.z + 0.02), (o.x - 0.02, o.y, o.z - 0.2), lente=24, fstop=2.8, foco=o)
    render("VID_20261127_130002.mp4", 1080, 1920, exposicao=0.2)
