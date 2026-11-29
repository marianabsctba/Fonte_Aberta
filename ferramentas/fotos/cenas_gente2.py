# Cenas com pessoas, parte 2: Otávio, Chico (vídeos, lives, selfie) e telas do jogo de terror.
import math, os, random
from mathutils import Vector, Matrix
from lib import *
from props import *
from veiculos import *
from cenas_gente import *


# ------------------------------------------------------------------ utilidades de pose e cena

def duplicar_pessoa(p, desloc, giro=0.0):
    objs = [p.rig] + list(p.rig.children_recursive)
    antes = set(bpy.data.objects)
    with bpy.context.temp_override(selected_objects=objs, selected_editable_objects=objs, active_object=p.rig, object=p.rig):
        bpy.ops.object.duplicate(linked=True)
    novos = novos_desde(antes)
    rig = next(o for o in novos if o.type == "ARMATURE")
    rig.location = Vector(desloc)
    rig.rotation_euler = (0, 0, math.radians(giro))
    atualizar()
    return rig


def listrar(p, cores=("#1d4fa8", "#d01818", "#ffffff"), escala=30.0):
    """Camisa de time: listras verticais nas cores dadas."""
    for o in p.objs:
        if not o.name.startswith("roupa_") or "shirt" not in o.name:
            continue
        m = bpy.data.materials.new("listras"); m.use_nodes = True
        nt = m.node_tree; pr = nt.nodes["Principled BSDF"]
        tc = nt.nodes.new("ShaderNodeTexCoord"); sep = nt.nodes.new("ShaderNodeSeparateXYZ"); nt.links.new(tc.outputs["Object"], sep.inputs[0])
        mul = nt.nodes.new("ShaderNodeMath"); mul.operation = "MULTIPLY"; mul.inputs[1].default_value = escala
        nt.links.new(sep.outputs["X"], mul.inputs[0])
        fr = nt.nodes.new("ShaderNodeMath"); fr.operation = "FRACT"; nt.links.new(mul.outputs[0], fr.inputs[0])
        rp = nt.nodes.new("ShaderNodeValToRGB"); rp.color_ramp.interpolation = "CONSTANT"
        el = rp.color_ramp.elements
        el[0].position = 0.0; el[0].color = C(cores[0])
        el[1].position = 0.4; el[1].color = C(cores[1])
        e3 = el.new(0.7); e3.color = C(cores[2])
        nt.links.new(fr.outputs[0], rp.inputs[0]); nt.links.new(rp.outputs[0], pr.inputs["Base Color"])
        pr.inputs["Roughness"].default_value = 0.6
        o.data.materials.clear(); o.data.materials.append(m)


def tingir_pele(p, cor, forca=0.7):
    """Multiplica a cor da pele (zumbi) mantendo a textura."""
    for sl in p.base.material_slots:
        m = sl.material
        if not m or not m.use_nodes:
            continue
        for n in list(m.node_tree.nodes):
            if n.type == "BSDF_PRINCIPLED":
                sock = n.inputs["Base Color"]
                if sock.links:
                    orig = sock.links[0].from_socket
                    mx = m.node_tree.nodes.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.blend_type = "MULTIPLY"
                    mx.inputs[0].default_value = forca
                    m.node_tree.links.new(orig, mx.inputs[6]); mx.inputs[7].default_value = C(cor)
                    m.node_tree.links.new(mx.outputs[2], sock)
                else:
                    sock.default_value = C(cor)


def luvas(p, cor="#101012"):
    """Pele inteira vira luva de nitrilo (só as mãos aparecem no quadro)."""
    m = mat("luva", cor, rug=0.5, coat=0.05)
    p.base.data.materials.clear(); p.base.data.materials.append(m)


def unhas(p, lado, cor="#c4101e"):
    m = mat("unha", cor, rug=0.12, coat=1.0)
    atualizar()
    for d in ("thumb", "index", "middle", "ring", "pinky"):
        pb = p.rig.pose.bones.get(f"{d}_03_{lado}")
        if not pb:
            continue
        M = p.rig.matrix_world @ pb.matrix
        ax = M.to_3x3().col[0].normalized(); al = M.to_3x3().col[1].normalized()
        dors = al.cross(ax).normalized()
        tip = p.rig.matrix_world @ pb.tail
        L = (pb.tail - pb.head).length
        esp = 0.0045 if d != "thumb" else 0.0055
        c = tip - al * L * 0.38 + dors * esp
        ob = esfera("unha", 1.0, c, m, seg=16)
        ob.scale = (0.0048 if d != "thumb" else 0.006, 0.0075, 0.0016)
        rot = Matrix((ax, al, dors)).transposed()
        ob.rotation_euler = rot.to_euler()
        prender(ob, p.rig, f"{d}_03_{lado}")


def celular_tela(loc, png, rot=(0, 0, 0), forca=1.6, nome="celular"):
    """Celular de frente (tela emissiva para +Z local)."""
    raiz = bpy.data.objects.new(nome, None); ligar(raiz); raiz.location = loc; raiz.rotation_euler = rot
    w, h, e = 0.0716, 0.1476, 0.0078
    corpo = laje_arred(nome + "_corpo", w, h, e, 0.0105, mat("corpo_cel", "#1b1c1f", rug=0.3, metal=0.5), borda=0.0018); corpo.parent = raiz
    corpo.location.z = -e
    tela = laje_arred(nome + "_tela", w - 0.003, h - 0.003, 0.0003, 0.009, mat_tela(nome + "_tela", png, forca), borda=0); tela.parent = raiz
    return raiz


def palco(slide_png, larg_tela=6.4, z_tela=3.2, y=5.0, forca=2.5):
    mundo_cor("#04050a", 0.02)
    chao(m=mat_ruido("carpete", "#1a1b22", "#22232c", escala=200, rug=0.95), tam=40)
    caixa("palco", (9, 4.2, 0.6), (0, y - 1.6, 0.3), mat_pbr("palco_m", "dark_wooden_planks", escala=0.8, tinta="#5a5a5a"), bevel=0.01)
    caixa("tela_moldura", (larg_tela + 0.2, 0.1, larg_tela * 9 / 16 + 0.2), (0, y + 0.06, z_tela), mat("moldura_tela", "#0a0a0c", rug=0.6), bevel=0.01)
    plano_img("telao", slide_png, larg_tela, (0, y, z_tela), (0, 0, 0), tela=True, emis=forca, alt=larg_tela * 9 / 16)
    parede((0, y + 0.2, 4), 14, 8, m=mat("fundo_palco", "#08090d", rug=0.9))
    luz("AREA", (0, y - 1.5, z_tela), (0, y - 6, 1.5), energia=60 * forca, tam=larg_tela, cor="#8fb4ff", forma="RECTANGLE", tam_y=3)


def plateia(n_fileiras=3, por_fileira=7, y0=-0.8, passo=1.0, z_cab=1.15, seed=3):
    """Cabeças da plateia vistas de costas: três pessoas-base duplicadas, baixadas até a altura de sentado."""
    bases = [pessoa("helio", sufixo="_pl1", roupa=[("toigo_fisherman_sweater", "lisa", ["#3a3f4a"])]),
             pessoa("bruna", sufixo="_pl2", roupa=[("toigo_basic_tucked_t-shirt", "lisa", ["#6a2a3a"])]),
             pessoa("kaique", sufixo="_pl3", roupa=[("elvs_crude_t-shirt_male", "lisa", ["#2a4a3a"])])]
    rnd = random.Random(seed)
    cadeira = mat("cadeira_aud", "#15161b", rug=0.7)
    usados = set()
    for f in range(n_fileiras):
        y = y0 - f * passo
        for k in range(por_fileira):
            x = (k - (por_fileira - 1) / 2) * 0.58 + rnd.uniform(-0.05, 0.05)
            caixa("enc_aud", (0.52, 0.08, 0.5), (x, y + 0.28, 0.75), cadeira, bevel=0.03, segs=3)
            if rnd.random() < 0.88:
                i = (f * 3 + k) % 3
                b = bases[i]
                z = z_cab - b.md["zolho"] + rnd.uniform(-0.05, 0.05)
                g = 180 + rnd.uniform(-15, 15)
                if i not in usados:
                    usados.add(i)
                    b.rig.location = (x, y, z); b.rig.rotation_euler = (0, 0, math.radians(g))
                else:
                    duplicar_pessoa(b, (x, y, z), g)
    atualizar()


# ------------------------------------------------------------------ Otávio: palestras, jantar, retrato

TERNO = dict(roupa=[("male_elegantsuit01", "tinta", ["#2a3a5c"]), ("shoes01", "lisa", ["#141414"])], sem_gravata=True)

@cena("IMG_8842.jpg")
def palestra_vpn():
    limpar(com_gente=True)
    palco(tex("slide_onda"), larg_tela=6.4, z_tela=3.3, y=5.0)
    o = pessoa("otavio", **TERNO)
    o.por((-1.5, 3.6, 0.6), giro=14)
    ik(o, "r", (-1.85, 3.25, 1.95), polo=(-0.5, 0.3, -1.0))
    fechar_mao(o, "r", curva=15, polegar=5)
    ik(o, "l", (-1.25, 3.4, 1.5), polo=(0.5, 0.4, -1.0))
    fechar_mao(o, "l", curva=60, polegar=30)
    luz("SPOT", (-0.5, 0.5, 5.5), (-1.5, 3.6, 1.6), energia=2500, cor="#fff1dc", spot=18, sombra_macia=0.3)
    plateia(3, 9, y0=-0.4, passo=0.95)
    camera((0.35, -3.6, 1.62), (-0.3, 4.0, 2.2), lente=26, fstop=8.0, foco=(-1.5, 3.6, 1.6))
    render("IMG_8842.jpg", 1080, 1080, exposicao=0.0)


@cena("IMG_20260920_174410.jpg")
def keynote_cultura():
    limpar(com_gente=True)
    palco(tex("telao_cultura"), larg_tela=7.2, z_tela=3.1, y=5.0, forca=2.0)
    o = pessoa("otavio", **TERNO)
    o.por((-0.9, 3.4, 0.6), giro=-6)
    ik(o, "r", (-1.05, 3.1, 1.6), polo=(-0.5, 0.3, -1.0))
    fechar_mao(o, "r", curva=70, polegar=30)
    cl = caixa("passador", (0.035, 0.09, 0.02), (0, 0, 0), mat("passador", "#111111", rug=0.4), bevel=0.006)
    atualizar()
    cl.location = o.osso("hand_r") + Vector((0.0, -0.05, -0.02))
    prender(cl, o.rig, "hand_r")
    ik(o, "l", (-0.55, 3.15, 1.75), polo=(0.5, 0.3, -1.0))
    fechar_mao(o, "l", curva=20, polegar=10)
    luz("SPOT", (0.5, 0.5, 5.5), (-0.9, 3.4, 1.7), energia=2200, cor="#fff1dc", spot=16, sombra_macia=0.3)
    camera((0.4, -2.0, 1.6), (0.65, 3.4, 2.05), lente=38, fstop=5.6, foco=(-0.9, 3.4, 1.9))
    render("IMG_20260920_174410.jpg", 1280, 960)


def sem_reflexo_de_luz():
    for o in bpy.data.objects:
        if o.type == "LIGHT":
            o.visible_glossy = False


def taca_vinho(loc):
    vidro = mat_vidro("vidro_taca", ior=1.5)
    vinho = mat("vinho", "#5a0a14", rug=0.05, transm=0.8, ior=1.34)
    perf = [(0, 0), (0.035, 0), (0.036, 0.003), (0.004, 0.006), (0.004, 0.11), (0.02, 0.12), (0.042, 0.16), (0.04, 0.21), (0.038, 0.21), (0.04, 0.16), (0.018, 0.122), (0, 0.12)]
    torno("taca", perf, loc, vidro, segs=48)
    torno("vinho_taca", [(0, 0.122), (0.017, 0.123), (0.038, 0.155), (0.0395, 0.165), (0, 0.165)], loc, vinho, segs=48)


@cena("rl_IMG_9033.jpg")
def jantar_otavio():
    limpar(com_gente=True)
    hdri("warm_restaurant_night", forca=0.8, rot=math.radians(30))
    toalha = mat_ruido("toalha_b", "#f6f4ee", "#ebe8e0", escala=200, rug=0.9, bump=0.1)
    torno("toalha_caida", [(0.0, 0.77), (0.77, 0.77), (0.78, 0.6), (0.79, 0.45)], (0, 0, 0), toalha, segs=64)
    o = pessoa("otavio", cracha="#1b2b4a", **TERNO)
    cracha_textura(o, tex("cracha_palestrante"), cor_fita="#1b2b4a")
    sentar(o)
    zp = altura_pes(o)
    o.por((0.05, 0.62, -zp), giro=0)
    for lado, s in (("l", 1), ("r", -1)):
        ik(o, lado, (0.05 + s * 0.18, 0.2, 0.79), polo=(s * 0.6, 0.3, -1.0))
        fechar_mao(o, lado, curva=35, polegar=15)
    cadeira_escritorio((0.05, 0.72, 0), giro=0, encosto=0.5)
    torno("prato_j", [(0, 0), (0.12, 0), (0.14, 0.012), (0.145, 0.016), (0.0, 0.006)], (-0.25, -0.2, 0.77), mat("porcelana", "#fbfbf8", rug=0.1, coat=0.6), segs=64)
    taca_vinho((0.22, -0.32, 0.77))
    taca_vinho((-0.05, 0.02, 0.77))
    plano_img("slide_cyber", tex("slide_cyber"), 3.0, (0.6, 3.2, 1.9), (0, 0, math.radians(-8)), tela=True, emis=2.0)
    luz("AREA", (-0.8, -1.0, 2.2), (0, 0.5, 1.0), energia=180, tam=1.2, cor="#ffd9a8")
    camera((0.15, -0.95, 1.08), (0.08, 0.6, 1.15), lente=30, fstop=2.8, foco=(0.05, 0.45, 1.2))
    sem_reflexo_de_luz()
    render("rl_IMG_9033.jpg", 1280, 960)


@cena("IMG_9102.jpg")
def retrato_bracos_cruzados():
    limpar(com_gente=True)
    hdri("canary_wharf", forca=1.0, rot=math.radians(60))
    chao(m=mat_pbr("piso_esc", "terrazzo_tiles", escala=0.6, proj="FLAT", rug_mult=0.4), tam=12)
    vid = mat_vidro("vidro_esc", ior=1.5)
    caixa("vidro_parede", (6, 0.02, 3), (0, 1.6, 1.5), vid, bevel=0)
    for x in (-1.8, -0.6, 0.6, 1.8):
        caixa("caixilho", (0.05, 0.06, 3), (x, 1.6, 1.5), mat("caixilho", "#2a2c30", rug=0.4, metal=0.8), bevel=0.004)
    o = pessoa("otavio", **TERNO)
    o.por((0, 0.4, 0), giro=-10)
    md = o.md
    peito = Vector((0, md["frente"], md["zolho"] - 0.33))
    ik(o, "r", o.mundo(peito + Vector((0.12, -0.07, 0.0))), polo=(-0.8, 0.2, -1.0))
    ik(o, "l", o.mundo(peito + Vector((-0.12, -0.1, -0.03))), polo=(0.8, 0.2, -1.0))
    fechar_mao(o, "r", curva=40, polegar=20)
    fechar_mao(o, "l", curva=40, polegar=20)
    luz("AREA", (-1.2, -1.2, 2.3), (0, 0.4, 1.5), energia=260, tam=1.4, cor="#fff6ea")
    luz("AREA", (1.4, -0.6, 1.8), (0, 0.4, 1.5), energia=80, tam=1.2, cor="#eaf2ff")
    camera((0.1, -2.1, 1.55), (0, 0.4, 1.4), lente=50, fstop=2.8, foco=(0, 0.3, 1.6))
    sem_reflexo_de_luz()
    render("IMG_9102.jpg", 1080, 1350)


# ------------------------------------------------------------------ Chico: vídeos, lives, selfie

def chico(**over):
    base = dict(oculos=dict(cor="#141414", forma="retangular", espessura=1.0))
    base.update(over)
    return pessoa("chico", **base)


@cena("VID_20240210_213012.mp4")
def chico_primeiro():
    limpar(com_gente=True)
    quarto_chico(ring_ligada=False, pc_ligado=True, luz_teto=40, leds=False)
    p = chico(roupa=[("elvs_crude_t-shirt_male", "lisa", ["#ffffff"])], mais_roupa=JEANS, sorriso=0.45)
    listrar(p, ("#1d4fa8", "#d01818", "#f4f4f4"), escala=14)
    sentar(p)
    zp = altura_pes(p)
    p.por((0.0, -0.75, -zp + 0.02), giro=0)
    cadeira_gamer((0.0, -0.62, 0), giro=0)
    apontar(p, "upperarm_r", (-0.8, -0.1, 0.25))
    apontar(p, "lowerarm_r", (-0.15, -0.1, 1.0))
    apontar(p, "hand_r", (-0.05, -0.05, 1.0))
    for lado, s_ in (("l", 1),):
        ik(p, "l", p.mundo((0.14, -0.3, 0.95)), polo=(0.6, 0.3, -1.0))
    girar(p, "head", "Y", 8)
    ring_light((0.0, -1.85, 0), alt=1.25, ligada=True, forca=10, giro=180)
    ventilador((0.78, 0.25, 0), giro=-150)
    luz("AREA", (0.0, -1.83, 1.25), (0, -0.75, 1.15), energia=60, tam=0.45, cor="#fff3e2")
    camera((0.0, -1.83, 1.25), (-0.12, -0.6, 1.12), lente=22, fstop=4.0, foco=p.olhos())
    render("VID_20240210_213012.mp4", 1080, 1920, exposicao=0.2)


def chico_webcam(nome, expr=(), corpo=None, roupa=None, ring=True, lanterna=False, w=1280, h=720, mundo_extra=None):
    limpar(com_gente=True)
    quarto_chico(ring_ligada=ring, pc_ligado=True, leds=True)
    p = chico(roupa=roupa or [("elvs_crude_t-shirt_male", "lisa", ["#e5e1d8"])], mais_roupa=JEANS, sorriso=0.2)
    headset_cabeca(p)
    for e, v in expr:
        expressao(p, e, v)
    sentar(p)
    zp = altura_pes(p)
    p.por((0.05, -0.62, -zp + 0.02), giro=180)
    cadeira_gamer((0.05, -0.75, 0), giro=200)
    if corpo:
        corpo(p)
    else:
        ik(p, "l", (0.2, -0.25, 0.8), polo=(0.6, -0.3, -1.0)); ik(p, "r", (-0.1, -0.25, 0.8), polo=(-0.6, -0.3, -1.0))
    if lanterna:
        o = p.olhos()
        base = Vector((o.x - 0.02, o.y + 0.13, o.z - 0.33))
        ik(p, "r", base + Vector((0, 0.0, -0.02)), polo=(-0.6, -0.3, -1.0), mao=(0.0, 0.2, 1.0))
        fechar_mao(p, "r", curva=70, polegar=40)
        ik(p, "l", (0.2, -0.4, 0.68), polo=(0.6, -0.3, -1.0))
        t = ph("small_plastic_torch", loc=tuple(base), rot=(0, 0, 0))
        a, b = limites(t)
        alt = b.z - a.z
        if alt < max(b.x - a.x, b.y - a.y):
            t.rotation_euler = (math.radians(90), 0, 0)
        luz("SPOT", (o.x, o.y + 0.1, o.z - 0.15), (o.x, o.y + 0.02, o.z + 0.3), energia=8, cor="#fff2d0", spot=40, sombra_macia=0.01)
    if mundo_extra:
        mundo_extra(p)
    camera((0.05, 0.16, 1.24), p.olhos() + Vector((0, 0, -0.12)), lente=24, fstop=2.8, foco=p.olhos())
    for o in bpy.data.objects:
        if o.type == "LIGHT" and o.data.type == "AREA" and o.data.energy == 80:
            o.data.energy = 30
    render(nome, w, h, exposicao=-0.2)
    return p


@cena("cam_grito")
def cam_grito():
    def corpo(p):
        girar(p, "spine_02", "X", 8)
        girar(p, "head", "X", 10)
        md = p.md
        ik(p, "l", p.mundo((md["meia"] + 0.09, md["frente"] + 0.06, md["zolho"] - 0.05)), polo=(1, 0.3, -0.6), mao=(0.0, 0.2, 1.0))
        ik(p, "r", p.mundo((-md["meia"] - 0.09, md["frente"] + 0.06, md["zolho"] - 0.05)), polo=(-1, 0.3, -0.6), mao=(0.0, 0.2, 1.0))
        fechar_mao(p, "l", curva=35); fechar_mao(p, "r", curva=35)
    chico_webcam("cam_grito", expr=(("mouth-open", 0.9), ("eyebrows-left-up", 0.7), ("eyebrows-right-up", 0.7), ("eye-left-opened-up", 0.6), ("eye-right-opened-up", 0.6)), corpo=corpo)


@cena("cam_pulo")
def cam_pulo():
    def corpo(p):
        girar(p, "spine_01", "X", 16)
        girar(p, "head", "X", 8)
        girar(p, "head", "Y", -10)
        apontar(p, "upperarm_l", (0.7, 0.2, 0.7)); apontar(p, "lowerarm_l", (0.2, 0.1, 1.0))
        apontar(p, "upperarm_r", (-0.7, 0.2, 0.7)); apontar(p, "lowerarm_r", (-0.2, 0.1, 1.0))
        p.rig.location.z += 0.09
    chico_webcam("cam_pulo", expr=(("mouth-open", 0.8), ("eyebrows-left-up", 0.8), ("eyebrows-right-up", 0.8), ("eye-left-opened-up", 0.7), ("eye-right-opened-up", 0.7)), corpo=corpo)


@cena("cam_lanterna")
def cam_lanterna():
    def roxo(p):
        luz("AREA", (0.9, -0.2, 1.6), p.olhos(), energia=120, tam=0.6, cor="#8a3cff")
        luz("AREA", (-0.9, -0.5, 1.4), p.olhos(), energia=60, tam=0.6, cor="#b040ff")
    chico_webcam("cam_lanterna", expr=(("mouth-corner-puller", 0.4),), roupa=[("toigo_fisherman_sweater", "lisa", ["#2a1d3a"])], ring=False, lanterna=True, mundo_extra=roxo, w=1080, h=1920)


@cena("VID_20261112_224008.mp4")
def chico_costas():
    limpar(com_gente=True)
    quarto_chico(ring_ligada=False, pc_ligado=True, tela_png="chico_tela", leds=True)
    tela = bpy.data.objects.get("mon_ch_tela")
    jogo = os.path.join(SAIDA, "jogo_corredor.png")
    if tela and os.path.exists(jogo):
        aplicar(tela, mat_tela("jogo_tela", jogo, 2.2))
    p = chico(roupa=[("elvs_crude_t-shirt_male", "lisa", ["#2a2a2e"])], mais_roupa=JEANS)
    sentar(p, joelho=110)
    zp = altura_pes(p)
    p.por((0.05, -0.62, -zp + 0.06), giro=180)
    girar(p, "spine_01", "X", 18)
    girar(p, "spine_02", "X", 10)
    girar(p, "head", "X", 18)
    o = arm(p, p.olhos())
    ik(p, "l", p.mundo(o + Vector((0.07, -0.1, -0.02))), polo=(1, 0.2, -0.4))
    ik(p, "r", p.mundo(o + Vector((-0.07, -0.1, -0.02))), polo=(-1, 0.2, -0.4))
    fechar_mao(p, "l", curva=40); fechar_mao(p, "r", curva=40)
    ol = p.olhos()
    preto = mat("bone_preto", "#141414", rug=0.8)
    esfera("bone_mao", 0.1, (ol.x, ol.y + 0.12, ol.z), preto, esc=(1.0, 0.55, 0.9))
    esfera("aba_mao", 0.1, (ol.x, ol.y + 0.17, ol.z - 0.06), preto, esc=(0.9, 0.9, 0.12))
    cadeira_gamer((0.05, -0.75, 0), giro=180)
    luz("AREA", (0.05, 0.1, 1.15), (0.05, -0.8, 1.1), energia=45, tam=0.6, cor="#9fb4c8")
    camera((0.78, -1.55, 1.78), (-0.02, 0.18, 1.0), lente=26, fstop=4.0, foco=(0.05, -0.5, 1.2))
    render("VID_20261112_224008.mp4", 1080, 1920, exposicao=0.3)


@cena("VID_20261128_100003.mp4")
def chico_desabafo():
    limpar(com_gente=True)
    quarto_chico(ring_ligada=False, pc_ligado=False, leds=False, luz_teto=0)
    sol((55, 0, 120), energia=1.2, cor="#fff4e0", ang=5)
    luz("AREA", (1.45, -2.0, 1.6), (1.0, -1.6, 1.0), energia=120, tam=1.2, cor="#eef4ff")
    cadeira_gamer((0.05, -0.75, 0), giro=200)
    p = chico(roupa=[("elvs_crude_t-shirt_male", "lisa", ["#5a5f66"])], mais_roupa=JEANS, sorriso=0.0, oculos=None)
    expressao(p, "eyebrows-left-inner-up", 0.6); expressao(p, "eyebrows-right-inner-up", 0.6)
    expressao(p, "eye-left-slit", 0.35); expressao(p, "eye-right-slit", 0.35)
    expressao(p, "eye-left-closure", 0.15); expressao(p, "eye-right-closure", 0.15)
    sentar(p, joelho=95)
    zp = altura_pes(p)
    p.por((1.0, -1.75, -zp + 0.1), giro=0)
    girar(p, "spine_02", "X", 6)
    o = arm(p, p.olhos())
    cel = celular_tela((0, 0, 0), tex("tt_historico"), forca=1.4)
    alvo = p.mundo(o + Vector((-0.2, -0.3, -0.34)))
    ik(p, "r", alvo + Vector((0.0, 0.03, -0.06)), polo=(-0.6, 0.3, -1.0))
    fechar_mao(p, "r", curva=55, polegar=30)
    cel.location = alvo
    cel.rotation_euler = (math.radians(80), 0, math.radians(-8))
    ik(p, "l", p.mundo(arm(p, p.osso("thigh_l", True)) + Vector((0.02, -0.05, 0.06))), polo=(0.6, 0, -1.0))
    camera((0.85, -2.5, 1.15), (0.7, 0.2, 0.9), lente=22, fstop=2.8, foco=p.olhos())
    render("VID_20261128_100003.mp4", 1080, 1920, exposicao=0.3)


@cena("IMG_20261128_060201.jpg")
def chico_selfie_olheira():
    limpar(com_gente=True)
    quarto_chico(ring_ligada=False, pc_ligado=False, leds=False)
    luz("AREA", (1.45, -1.2, 1.7), (0.5, -1.2, 1.2), energia=12, tam=1.0, cor="#7e9cc8")
    p = chico(roupa=[("elvs_crude_t-shirt_male", "lisa", ["#3a3d44"])], mais_roupa=JEANS, sorriso=0.0, oculos=None)
    expressao(p, "eyebrows-left-inner-up", 0.5); expressao(p, "eyebrows-right-inner-up", 0.5)
    expressao(p, "eye-left-slit", 0.45); expressao(p, "eye-right-slit", 0.45)
    expressao(p, "mouth-depression", 0.3)
    expressao(p, "eye-left-closure", 0.2); expressao(p, "eye-right-closure", 0.2)
    p.por((0.2, -1.2, 0), giro=20)
    o = p.olhos()
    cam = o + Vector((-0.1, -0.42, 0.12))
    ik(p, "r", cam + Vector((-0.08, 0.06, -0.12)), polo=(-0.6, 0.3, -1.0))
    luz("AREA", tuple(cam + Vector((0, 0.02, 0))), o, energia=3.5, tam=0.12, cor="#e8f0ff")
    camera(tuple(cam), o + Vector((0.02, 0, -0.03)), lente=24, fstop=2.2, rolo=6, foco=o)
    render("IMG_20261128_060201.jpg", 1080, 1350, exposicao=0.8)


# ------------------------------------------------------------------ jogo de terror (telas das lives)

def corredor_hospital(com_escada=False):
    mundo_cor("#000000", 0.0)
    verde = mat_ruido("parede_hosp", "#6d7b68", "#4f5a4b", escala=2, rug=0.6, bump=0.04, detalhe=6)
    piso = mat_pbr("piso_hosp", "floor_tiles_06", escala=0.8, proj="FLAT", tinta="#8a8f86", rug_mult=0.6)
    chao(m=piso, tam=30)
    for x in (-1.2, 1.2):
        plano("parede_h", 30, 3, (x, 8, 1.5), (0, 0, math.pi / 2), verde)
    plano("teto_h", 2.4, 30, (0, 8, 3.0), (math.pi / 2, 0, 0), mat("teto_h", "#2a2d28", rug=0.9))
    for k in range(5):
        y = 2 + k * 3.2
        porta((1.19, y, 0), giro=90, abertura=0, nome=f"ph{k}", cor="#8a8f80")
        luzmat = mat("fluor", "#ffffff", emis="#d8f0d0", forca=3.0 if k in (1, 3) else 0.0)
        caixa("lum", (0.25, 1.2, 0.04), (0, y, 2.98), luzmat, bevel=0.005)
        if k in (1, 3):
            luz("AREA", (0, y, 2.9), (0, y, 0), energia=30, tam=1.2, cor="#cfe8c8", forma="RECTANGLE", tam_y=0.25)
    caixa("maca", (0.65, 1.9, 0.08), (-0.75, 5.5, 0.8), mat("lencol_h", "#c9c6b8", rug=0.9), bevel=0.02, rot=(0, 0, 0.2))
    if com_escada:
        degr = mat_pbr("degrau", "concrete_floor_02", escala=0.8)
        for k in range(14):
            caixa("degrau", (2.3, 0.3, 0.09 + k * 0.18 + 0.09), (0, 6.5 + k * 0.3, (0.09 + k * 0.18 + 0.09) / 2), degr, bevel=0.005)
    luz("SPOT", (0.25, -0.3, 1.5), (0, 8, 1.0), energia=180, cor="#fff2d0", spot=32, sombra_macia=0.02)


@cena("jogo_corredor")
def jogo_corredor():
    limpar()
    corredor_hospital()
    camera((0.1, -0.5, 1.6), (0, 10, 1.4), lente=22, fstop=0)
    render("jogo_corredor", 1920, 1080, exposicao=0.6)


@cena("jogo_escada")
def jogo_escada():
    limpar(com_gente=True)
    corredor_hospital(com_escada=True)
    z = pessoa("kaique", sufixo="_zumbi", roupa=[("toigo_fisherman_sweater", "lisa", ["#3a342c"])], mais_roupa=PRETO_CALCA, sorriso=0.0)
    tingir_pele(z, "#9aa890", 0.85)
    expressao(z, "mouth-open", 0.7)
    z.por((0.2, 7.4, 0.18 * 4), giro=0)
    apontar(z, "upperarm_l", (0.25, -0.9, 0.1)); apontar(z, "lowerarm_l", (0.15, -1.0, 0.0))
    apontar(z, "upperarm_r", (-0.25, -0.9, 0.0)); apontar(z, "lowerarm_r", (-0.1, -1.0, -0.1))
    girar(z, "head", "Y", 18)
    girar(z, "spine_02", "X", -12)
    fechar_mao(z, "l", curva=30); fechar_mao(z, "r", curva=30)
    luz("SPOT", (0.25, 4.3, 1.5), (0.2, 7.4, 1.8), energia=120, cor="#fff2d0", spot=30, sombra_macia=0.02)
    camera((0.1, 4.6, 1.6), (0.15, 9, 2.0), lente=22, fstop=0)
    render("jogo_escada", 1920, 1080, exposicao=0.6)


@cena("jogo_boneco")
def jogo_boneco():
    limpar(com_gente=True)
    corredor_hospital()
    b = pessoa("tati", sufixo="_boneco", anos=8, alt=0.3, cabelo="long01", cor_cabelo="#1a120c", sorriso=0.9, sorriso_aberto=True,
               roupa=[("joepal_crude_t-shirt_female", "lisa", ["#6a1a2a"])])
    porc = mat("porcelana_boneco", "#efe6dc", rug=0.25, coat=0.6)
    for sl in b.base.material_slots:
        if sl.material:
            sl.material = porc
    b.por((0.0, 1.4, 0.0), giro=0)
    expressao(b, "eye-left-opened-up", 1.0); expressao(b, "eye-right-opened-up", 1.0)
    o = b.olhos()
    luz("POINT", (o.x + 0.0, o.y - 0.3, o.z - 0.35), energia=5, cor="#e8f0ff", sombra_macia=0.02)
    luz("POINT", (o.x + 0.4, o.y + 0.2, o.z + 0.1), energia=4, cor="#ff2010", sombra_macia=0.02)
    camera((0.02, o.y - 0.34, o.z + 0.0), o + Vector((0, 0, -0.03)), lente=24, fstop=0)
    render("jogo_boneco", 1920, 1080, exposicao=0.5)
