# Cenas com pessoas do elenco (MakeHuman via gerador dos retratos) e as telas de jogo das lives.
import math, random
from mathutils import Vector, Matrix
from lib import *
from props import *
from veiculos import *

PRETO_CALCA = [("cortu_cargo_pants", "lisa", ["#2b2d33"]), ("shoes02", "lisa", ["#1d1d1f"])]
JEANS = [("toigo_wool_pants", "lisa", ["#34465e"]), ("shoes01", "lisa", ["#2a2a2a"])]


# ------------------------------------------------------------------ acessórios extras

def headset_cabeca(p, cor="#1b1b1f", raio_concha=0.05):
    md = p.md
    m = mat("hs_" + p.id, cor, rug=0.35)
    alm = mat("hs_alm_" + p.id, "#2a2a2e", rug=0.9)
    x = md["meia"] + 0.022
    y = md["frente"] + 0.088
    z = md["zolho"] - 0.035
    topo = md["topo"] + 0.012
    pts = []
    for i in range(17):
        a = math.pi * i / 16
        pts.append((math.cos(a) * (x - 0.004), y, z + 0.03 + (topo - z - 0.03) * math.sin(a)))
    objs = [tubo("hs_arco", pts, 0.011, m)]
    for s in (1, -1):
        c = cilindro("hs_concha", raio_concha, 0.04, (s * (x + 0.012), y, z), m, rot=(0, math.pi / 2, 0), bevel=0.01)
        a = torno("hs_almof", [(0.0, 0.0), (raio_concha * 0.6, 0.0), (raio_concha * 0.95, 0.004), (raio_concha, 0.014), (raio_concha * 0.85, 0.022), (0.0, 0.022)], (s * (x - 0.012), y, z), alm, rot=(0, -s * math.pi / 2, 0))
        objs += [c, a]
    mic = tubo("hs_mic", [(x + 0.03, y, z - 0.02), (x + 0.02, y - 0.06, z - 0.06), (0.03, md["frente"] - 0.02, z - 0.085)], 0.004, m)
    objs.append(mic)
    for o in objs:
        prender(o, p.rig, "head")
    return objs


def lentes_escuras(p):
    esc = mat("lente_escura", "#0b0b0c", rug=0.03, metal=0.3, coat=1.0)
    for o in p.objs:
        if o.name.startswith("lente"):
            aplicar(o, esc)


def estampa_peito(p, png, larg=0.16, dz=-0.32, dy=-0.004):
    """Estampa colada no peito da camiseta (plano com alfa, preso ao spine_03)."""
    md = p.md
    roupa = [o for o in p.objs if o.name.startswith("roupa_")]
    z = md["zolho"] + dz
    pts = [pt for o in roupa for pt in pontos_mundo(o) if abs(pt.x) < 0.03 and abs(pt.z - z) < 0.03]
    y = (min(pt.y for pt in pts) if pts else md["frente"] + 0.02) + dy
    ob = plano_img("estampa", png, larg, (0, y, z), (math.radians(-8), 0, 0), alfa=True, rug=0.7)
    prender(ob, p.rig, "spine_03")
    return ob


def pontos_mundo(o):
    dg = bpy.context.evaluated_depsgraph_get()
    ev = o.evaluated_get(dg)
    me = ev.to_mesh()
    r = [o.matrix_world @ v.co for v in me.vertices]
    ev.to_mesh_clear()
    return r


def cracha_textura(p, png, cor_fita=None):
    """Troca a frente do crachá do gerador por uma imagem (ou deixa liso, virado)."""
    for o in p.objs:
        n = o.name.split(".")[0]
        if n in ("faixa", "foto"):
            o.hide_render = True
        if n == "cartao":
            if png:
                atualizar()
                c = o.matrix_world.translation
                d = o.dimensions
                pl = plano("cracha_frente", d.x * 0.98, d.z * 0.98, (c.x, c.y - d.y / 2 - 0.0007, c.z), (0, 0, 0), mat_img("cracha_img", png, rug=0.3))
                prender(pl, p.rig, "spine_03")
            else:
                aplicar(o, mat("cracha_verso", "#1f5fbf", rug=0.35))
        if n == "fita" and cor_fita:
            aplicar(o, mat("fita_c", cor_fita, rug=0.6))


def olheiras(p, forca=0.5):
    """Escurece a pele abaixo dos olhos (casca fina sobre o rosto)."""
    R = retratos()
    md = p.md
    ce, cd = md["ce"], md["cd"]
    def f(pt):
        best = 0.0
        for c in (ce, cd):
            dx = abs(pt.x - c.x) / 0.022
            dz = (c.z - 0.012 - pt.z) / 0.012
            if pt.y > md["frente"] + 0.03 or dx > 1:
                continue
            if -1.2 < dz < 1.3:
                best = max(best, (1 - dx) * (1 - abs(dz) / 1.3))
        return best * forca
    ob = R["casca"](p.base, "olheira", f, "#3a2418", escala=6000, limiar=3.0, afasta=0.0003, opac=0.85)
    prender(ob, p.rig, "head")
    return ob


def olhos_para_cima(p, graus=22):
    olhos = next((o for o in p.objs if o.name.startswith("olhos")), None)
    if not olhos:
        return
    md = p.md
    c = (md["ce"] + md["cd"]) / 2
    c.y += 0.012
    M = Matrix.Translation(c) @ Matrix.Rotation(math.radians(-graus), 4, "X") @ Matrix.Translation(-c)
    olhos.data.transform(M)


def capuz_cabeca(p, cor="#141416"):
    md = p.md
    m = mat_ruido("moletom_capuz", cor, "#1d1d20", escala=600, rug=0.9, bump=0.2)
    cx, cy, cz = 0.0, md["frente"] + 0.085, md["zolho"] + 0.0
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=40, v_segments=24, radius=1.0)
    for v in list(bm.verts):
        v.co.x *= md["meia"] + 0.035
        v.co.y *= 0.135
        v.co.z *= (md["topo"] - md["zolho"]) + 0.05
    apagar = [f for f in bm.faces if f.calc_center_median().y < -0.07 and f.calc_center_median().z > -0.09]
    apagar += [f for f in bm.faces if f.calc_center_median().z < -0.11]
    bmesh.ops.delete(bm, geom=list(set(apagar)), context="FACES")
    me = bpy.data.meshes.new("capuz"); bm.to_mesh(me); bm.free()
    ob = ligar(bpy.data.objects.new("capuz", me)); ob.location = (cx, cy, cz); me.materials.append(m)
    sol = ob.modifiers.new("esp", "SOLIDIFY"); sol.thickness = 0.012
    sd = ob.modifiers.new("sub", "SUBSURF"); sd.levels = 1; sd.render_levels = 2
    deformar_ruido(ob, 0.006, 0.05)
    suave(ob, 80)
    prender(ob, p.rig, "head")
    # caimento do capuz até os ombros
    ombro = loft("capuz_ombro", [(cz - 0.12, cz - 0.08, 0, 0.0, 2.0)], m, n=8, sub=0) if False else None
    return ob


def mascara_caveira(p):
    """Máscara de caveira: casca do rosto com pintura procedural (órbitas, nariz e dentes escuros)."""
    md = p.md
    base = p.base
    sd = [m for m in base.modifiers if m.type in ("MASK", "SUBSURF") and m.show_viewport]
    for m in sd:
        m.show_viewport = False
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(base.evaluated_get(dg))
    for m in sd:
        m.show_viewport = True
    me.transform(base.matrix_world)
    bm = bmesh.new(); bm.from_mesh(me); bm.normal_update()
    fr = md["frente"]
    manter = set()
    for v in bm.verts:
        if v.co.y < fr + 0.045 and md["queixo"] - 0.02 < v.co.z < md["zolho"] + 0.07 and abs(v.co.x) < md["meia"] * 0.95:
            manter.add(v.index)
    for v in bm.verts:
        if v.index in manter:
            v.co.y -= 0.005
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if not all(v.index in manter for v in f.verts)], context="FACES_ONLY")
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context="VERTS")
    bm.to_mesh(me); bm.free()
    me.materials.clear()
    ob = ligar(bpy.data.objects.new("caveira", me))
    for f in me.polygons:
        f.use_smooth = True
    mt = bpy.data.materials.new("caveira"); mt.use_nodes = True
    nt = mt.node_tree; pr = nt.nodes["Principled BSDF"]
    tc = nt.nodes.new("ShaderNodeTexCoord")
    escuro = None
    def dist(ponto, raio, esc=(1, 1, 1)):
        sub = nt.nodes.new("ShaderNodeVectorMath"); sub.operation = "SUBTRACT"; sub.inputs[1].default_value = ponto
        nt.links.new(tc.outputs["Object"], sub.inputs[0])
        mul = nt.nodes.new("ShaderNodeVectorMath"); mul.operation = "MULTIPLY"; mul.inputs[1].default_value = esc
        nt.links.new(sub.outputs[0], mul.inputs[0])
        ln = nt.nodes.new("ShaderNodeVectorMath"); ln.operation = "LENGTH"; nt.links.new(mul.outputs[0], ln.inputs[0])
        lt = nt.nodes.new("ShaderNodeMath"); lt.operation = "LESS_THAN"; lt.inputs[1].default_value = raio
        nt.links.new(ln.outputs["Value"], lt.inputs[0])
        return lt.outputs[0]
    zon = [dist(tuple(md["ce"]), 0.027, (1, 0.5, 1.1)), dist(tuple(md["cd"]), 0.027, (1, 0.5, 1.1)),
           dist((0, fr, md["zolho"] - 0.045), 0.011, (1.3, 1, 1)), dist((0, fr, md["zolho"] - 0.085), 0.024, (0.8, 1, 2.6))]
    acc = zon[0]
    for z in zon[1:]:
        mx = nt.nodes.new("ShaderNodeMath"); mx.operation = "MAXIMUM"
        nt.links.new(acc, mx.inputs[0]); nt.links.new(z, mx.inputs[1]); acc = mx.outputs[0]
    mix = nt.nodes.new("ShaderNodeMix"); mix.data_type = "RGBA"
    nt.links.new(acc, mix.inputs[0])
    mix.inputs[6].default_value = C("#e8e2d2"); mix.inputs[7].default_value = C("#050505")
    nt.links.new(mix.outputs[2], pr.inputs["Base Color"])
    pr.inputs["Roughness"].default_value = 0.45
    me.materials.append(mt)
    prender(ob, p.rig, "head")
    return ob


def colete(p, cor="#ff6a13", faixa="#c9ccd0"):
    """Colete de loja por cima da camisa: casca da camisa sem mangas, um pouco afastada, com faixas refletivas."""
    roupa = [o for o in p.objs if o.name.startswith("roupa_") and any(k in o.name for k in ("shirt", "t-shirt", "polo", "sweater"))]
    if not roupa:
        return None
    o = roupa[0]
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
    me.transform(o.matrix_world)
    md = p.md
    bm = bmesh.new(); bm.from_mesh(me); bm.normal_update()
    lim = md["meia"] * 2.7
    yc = md["frente"] + 0.1
    for v in bm.verts:
        v.co.x *= 1.05
        v.co.y = yc + (v.co.y - yc) * 1.08
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if abs(f.calc_center_median().x) > lim or f.calc_center_median().z > md["zolho"] - 0.2], context="FACES")
    bm.to_mesh(me); bm.free()
    me.materials.clear()
    ob = ligar(bpy.data.objects.new("colete", me))
    for f in me.polygons:
        f.use_smooth = True
    mt = bpy.data.materials.new("colete"); mt.use_nodes = True
    nt = mt.node_tree; pr = nt.nodes["Principled BSDF"]
    tc = nt.nodes.new("ShaderNodeTexCoord"); sep = nt.nodes.new("ShaderNodeSeparateXYZ"); nt.links.new(tc.outputs["Object"], sep.inputs[0])
    z1 = md["zolho"] - 0.55
    f1 = nt.nodes.new("ShaderNodeMapRange"); f1.interpolation_type = "STEPPED" if False else "LINEAR"
    a = nt.nodes.new("ShaderNodeMath"); a.operation = "COMPARE"; a.inputs[1].default_value = z1; a.inputs[2].default_value = 0.022
    nt.links.new(sep.outputs["Z"], a.inputs[0])
    b = nt.nodes.new("ShaderNodeMath"); b.operation = "COMPARE"; b.inputs[1].default_value = z1 + 0.15; b.inputs[2].default_value = 0.022
    nt.links.new(sep.outputs["Z"], b.inputs[0])
    mx = nt.nodes.new("ShaderNodeMath"); mx.operation = "MAXIMUM"; nt.links.new(a.outputs[0], mx.inputs[0]); nt.links.new(b.outputs[0], mx.inputs[1])
    mix = nt.nodes.new("ShaderNodeMix"); mix.data_type = "RGBA"; nt.links.new(mx.outputs[0], mix.inputs[0])
    mix.inputs[6].default_value = C(cor); mix.inputs[7].default_value = C(faixa)
    nt.links.new(mix.outputs[2], pr.inputs["Base Color"])
    pr.inputs["Roughness"].default_value = 0.7
    me.materials.append(mt)
    prender(ob, p.rig, "spine_03")
    return ob


def chapeu_tirolês(p, cor="#2f4a2a"):
    md = p.md
    feltro = mat_ruido("feltro", cor, "#3b5a33", escala=300, rug=0.95, bump=0.1)
    perf = [(0.0, 0.0), (0.15, 0.0), (0.16, 0.008), (0.15, 0.012), (0.1, 0.014), (0.095, 0.06), (0.085, 0.1), (0.05, 0.115), (0.0, 0.11)]
    h = torno("tirol", perf, (0.03, md["frente"] + 0.095, md["topo"] - 0.01), feltro, segs=48, rot=(math.radians(-6), math.radians(-16), 0))
    h.scale = (0.72, 0.85, 0.75)
    sol = h.modifiers.new("esp", "SOLIDIFY"); sol.thickness = 0.004
    pena = tubo("pena", [(0.1, md["frente"] + 0.1, md["topo"] + 0.0), (0.13, md["frente"] + 0.13, md["topo"] + 0.06), (0.12, md["frente"] + 0.16, md["topo"] + 0.12)], 0.006, mat("pena", "#c43a2a", rug=0.8))
    prender(h, p.rig, "head"); prender(pena, p.rig, "head")


def tiara_flores(p):
    md = p.md
    rnd = random.Random(4)
    cores = ["#f6c1d0", "#ffffff", "#f7d35a", "#e86a8a", "#b9d7f0"]
    folha = mat("folha_t", "#4f7a3a", rug=0.6)
    for k in range(22):
        a = math.pi * (0.06 + 0.88 * k / 21)
        x = math.cos(a) * (md["meia"] + 0.01)
        y = md["frente"] + 0.075 - math.sin(a) * 0.02
        z = md["zolho"] + 0.035 + math.sin(a) * (md["topo"] - md["zolho"] - 0.02)
        f = esfera("flor", rnd.uniform(0.011, 0.016), (x, y - 0.01, z), mat("flor" + str(k % 5), cores[k % 5], rug=0.6), esc=(1, 0.6, 1))
        prender(f, p.rig, "head")


def caneca_chope(loc, olhar=None, h=0.15, r=0.042):
    vidro = mat_vidro("vidro_chope", ior=1.5, coat=0.5)
    cerveja = mat("chope", "#e2a01c", rug=0.05, transm=0.9, ior=1.33)
    espuma = mat_ruido("espuma", "#fbf6ea", "#f2e6c8", escala=200, rug=0.8, bump=0.3)
    raiz = bpy.data.objects.new("chope", None); ligar(raiz); raiz.location = loc
    perf = [(0, 0), (r * 0.95, 0), (r, 0.01), (r, h), (r - 0.004, h), (r - 0.004, 0.018), (0, 0.018)]
    v = torno("caneca_vidro", perf, (0, 0, 0), vidro, segs=48); v.parent = raiz
    c = torno("cerveja", [(0, 0.019), (r - 0.0045, 0.019), (r - 0.0045, h * 0.82), (0, h * 0.82)], (0, 0, 0), cerveja, segs=48); c.parent = raiz
    e = torno("espuma", [(0, h * 0.82), (r - 0.0045, h * 0.82), (r - 0.002, h + 0.008), (r * 0.6, h + 0.016), (0, h + 0.017)], (0, 0, 0), espuma, segs=48); e.parent = raiz
    a = tubo("alca_chope", [(r - 0.002, 0, h * 0.85), (r + 0.035, 0, h * 0.8), (r + 0.04, 0, h * 0.35), (r - 0.002, 0, h * 0.22)], 0.008, vidro); a.parent = raiz
    if olhar:
        d = Vector(olhar) - Vector(loc)
        raiz.rotation_euler = (0, 0, math.atan2(d.y, d.x) + math.radians(70))
    return raiz


# ------------------------------------------------------------------ cômodos

def quarto_chico(ring_ligada=True, pc_ligado=True, tela_png="chico_tela", luz_teto=0.0, leds=True, cama=True):
    mundo_cor("#08080c", 0.03)
    chao(m=mat_pbr("piso_ch", "floor_tiles_06", escala=0.7, proj="FLAT", tinta="#d8d2c8"), tam=10)
    azul = mat_pbr("parede_azul", "painted_plaster_wall", escala=1.2, tinta="#4f7fb8", nor=0.4)
    parede((0, 0.6, 1.35), 3.2, 2.7, m=azul)
    parede((0, -2.6, 1.35), 3.2, 2.7, rot_z=math.pi, m=azul)
    parede((-1.5, -1.0, 1.35), 3.4, 2.7, rot_z=math.pi / 2, m=azul)
    parede((1.5, -1.0, 1.35), 3.4, 2.7, rot_z=-math.pi / 2, m=azul)
    plano("teto", 3.2, 3.4, (0, -1.0, 2.7), (math.pi / 2, 0, 0), mat("teto_ch", "#e8e6e0", rug=0.9))
    mesa(1.2, 0.6, 0.74, m=mat_ruido("mdf_preto", "#1b1b1d", "#232326", escala=40, rug=0.4))
    info = monitor(tex(tela_png) if pc_ligado else tex("painel_vazio"), (0.05, 0.2, 0.74), giro=0, forca=1.8 if pc_ligado else 0.0, nome="mon_ch")
    lula_boneco((0.25, 0.2, info["zc"] + info["H"] / 2 + 0.002), tam=0.075)
    caixa("gabinete", (0.2, 0.42, 0.45), (0.45, 0.25, 0.74 + 0.225), mat("gabinete", "#141416", rug=0.3), bevel=0.006)
    if pc_ligado:
        fita_led((0.35, 0.04, 0.8), (0.35, 0.04, 1.15), "#ff2fa0", forca=8, raio=0.003)
    teclado((-0.13, -0.05, 0.742), giro=0, cor_tecla="#1d1d20", cor_destaque="#29e07a", legendas=False, nome="tec_ch")
    ring_light((-0.62, -0.25, 0), alt=1.55, ligada=ring_ligada, forca=8)
    if ring_ligada:
        luz("AREA", (-0.62, -0.25, 1.55), (0.05, -0.6, 1.1), energia=80, tam=0.45, cor="#fff3e2")
    chapeu_vaqueiro((-1.47, -0.3, 1.7), rot=(0, math.radians(80), 0))
    if leds:
        fita_led((-1.45, -2.55, 2.0), (1.45, -2.55, 2.0), "#ff2fa0", forca=14)
        fita_led((-1.45, -2.55, 0.5), (1.45, -2.55, 0.5), "#29e07a", forca=10)
        luz("AREA", (0, -2.3, 2.0), (0, -2.6, 1.3), energia=25, tam=2.5, cor="#ff2fa0", forma="RECTANGLE", tam_y=0.2)
    # prateleira com bonecos e pôster na parede do fundo (atrás de quem senta na cadeira)
    caixa("prat_ch", (0.9, 0.2, 0.025), (-0.4, -2.5, 1.55), mat_pbr("prat_ch", "oak_veneer_01"), bevel=0.003)
    for k, c in enumerate(["#ff2fa0", "#29e07a", "#ffd400", "#4dd2ff"]):
        lula_boneco((-0.7 + k * 0.2, -2.5, 1.565), cor=c, tam=0.06)
    caixa("poster", (0.5, 0.01, 0.7), (0.6, -2.59, 1.45), mat_img("poster", tex("chico_tela"), rug=0.6), bevel=0.0)
    if cama:
        caixa("cama_base", (0.95, 1.95, 0.3), (1.0, -1.2, 0.15), mat_pbr("cama_m", "oak_veneer_01", tinta="#9a7a5a"), bevel=0.01)
        caixa("colchao", (0.92, 1.9, 0.2), (1.0, -1.2, 0.4), mat_ruido("lencol", "#d9d4e8", "#c8c2dc", escala=60, rug=0.9, bump=0.1), bevel=0.05, segs=4)
        caixa("travesseiro", (0.6, 0.38, 0.12), (1.0, -0.42, 0.55), mat_ruido("fronha", "#f1eee6", "#e2ddd2", escala=60, rug=0.9), bevel=0.05, segs=4)
    ventilador((-1.15, -2.2, 0), giro=40)
    if luz_teto:
        luz("POINT", (0, -1.0, 2.6), energia=luz_teto, cor="#ffe9cc", sombra_macia=0.15)
    return info


def ventilador(loc, giro=0.0, cor="#e9e9ea"):
    raiz = bpy.data.objects.new("ventilador", None); ligar(raiz); raiz.location = loc; raiz.rotation_euler = (0, 0, math.radians(giro))
    pl = mat("vent_plast", cor, rug=0.35)
    cinza = mat("vent_cinza", "#9a9ca0", rug=0.3, metal=0.6)
    b = cilindro("vent_base", 0.18, 0.04, (0, 0, 0.02), pl, bevel=0.012); b.parent = raiz
    t = cilindro("vent_haste", 0.016, 1.05, (0, 0, 0.56), cinza); t.parent = raiz
    mo = esfera("vent_motor", 0.07, (0, 0.04, 1.12), pl, esc=(1, 1.3, 1)); mo.parent = raiz
    for r in (0.21, 0.15, 0.08):
        for yy in (-0.06, -0.015):
            g = torno("vent_grade", [(r - 0.002, -0.0015), (r + 0.002, 0), (r - 0.002, 0.0015)], (0, yy - 0.02, 1.12), pl, segs=64, rot=(math.pi / 2, 0, 0)); g.parent = raiz
    for k in range(24):
        a = 2 * math.pi * k / 24
        g = tubo("vent_raio", [(0, -0.09, 1.12), (math.cos(a) * 0.21, -0.075, 1.12 + math.sin(a) * 0.21), (math.cos(a) * 0.22, -0.035, 1.12 + math.sin(a) * 0.22)], 0.0012, pl, tipo="POLY"); g.parent = raiz
    for k in range(5):
        a = 2 * math.pi * k / 5
        pa = esfera("vent_pa", 0.08, (math.cos(a) * 0.1, -0.05, 1.12 + math.sin(a) * 0.1), mat("pa", "#9ed0f0", rug=0.2, transm=0.4), esc=(1.0, 0.08, 0.55), rot=(0, -a + 0.4, 0))
        pa.parent = raiz
    return raiz


def mesa_thiago(desloc, giro=0.0, sticker=True, tela_dir="discordia_zoom", forca=2.0):
    antes = set(bpy.data.objects)
    mesa(1.4, 0.7, 0.75, m=mat_pbr("tampo_t", "oak_veneer_01", escala=1.0, tinta="#3a3a3a", rug_mult=0.8))
    mousepad((-0.05, -0.13, 0.75), (0.95, 0.36))
    esq = monitor(tex("ide"), (-0.33, 0.14, 0.75), giro=10, forca=forca, nome="mon_esq")
    dir_ = monitor(tex(tela_dir), (0.33, 0.14, 0.75), giro=-10, forca=forca, nome="mon_dir")
    if sticker:
        adesivo(tex("polvo"), 0.13, (esq["W"] / 2 - 0.04, -0.0118, esq["z_tela0"] - 0.011 + 0.006), esq["raiz"], nome="polvo")
    teclado((-0.21, -0.07, 0.752), giro=0)
    mouse((0.28, -0.14, 0.752), giro=-5)
    fita_led((-0.75, 0.33, 1.02), (0.75, 0.33, 1.02), "#8a3cff", forca=30)
    for info, s in ((esq, -1), (dir_, 1)):
        luz("AREA", (s * 0.33, 0.1, info["zc"]), (s * 0.2, -0.8, 0.9), energia=6 * forca, tam=0.55, cor="#bcd0ff", forma="RECTANGLE", tam_y=0.3)
    novos = novos_desde(antes)
    mover(novos, desloc, giro)
    return esq, dir_


# ------------------------------------------------------------------ Jéssica e o bolo (Thiago ao fundo)

@cena("VID_20261121_221034.mp4")
def bolo_jessica():
    limpar(com_gente=True)
    mundo_cor("#0b0b10", 0.05)
    chao(m=mat_pbr("piso_k", "floor_tiles_06", escala=0.6, proj="FLAT"), tam=14)
    mp = mat_pbr("parede_k", "painted_plaster_wall", escala=1.3, tinta="#efe8dc", nor=0.3)
    parede_com_vao(1.4, 0.55, 0.84, 2.12, larg_total=6, m=mp)
    porta((0.55, 1.4, 0), abertura=95, nome="porta_quarto")
    mq = mat_pbr("parede_q", "painted_plaster_wall", escala=1.3, tinta="#5c6170", nor=0.4)
    parede((0.6, 3.9, 1.35), 4, 2.7, m=mq)
    parede((-0.9, 2.6, 1.35), 2.6, 2.7, rot_z=math.pi / 2, m=mq)
    parede((2.1, 2.6, 1.35), 2.6, 2.7, rot_z=-math.pi / 2, m=mq)
    plano("teto_q", 4, 2.6, (0.6, 2.6, 2.7), (math.pi / 2, 0, 0), mat("teto_q", "#d8d6d0", rug=0.9))
    # mesa do Thiago no quarto, encostada na parede do fundo
    mesa_thiago((0.62, 3.45, 0), giro=0, forca=2.6)
    t = pessoa("thiago", headset="#1b1b1f", mais_roupa=JEANS)
    sentar(t)
    zp = altura_pes(t)
    t.por((0.2, 2.98, -zp), giro=180)
    cadeira_escritorio((0.2, 2.86, 0), giro=180, encosto=0.32)
    girar(t, "spine_01", "X", -10)
    ik(t, "l", (0.42, 3.33, 0.80), polo=(0.6, 0.4, -1.0))
    ik(t, "r", (0.05, 3.33, 0.80), polo=(-0.6, 0.4, -1.0))
    fechar_mao(t, "l", curva=25, polegar=10)
    fechar_mao(t, "r", curva=25, polegar=10)
    # cozinha: bancada com o bolo
    bancada(2.4, 0.65, 0.92, textura="marble_01", escala=0.8, loc=(0, 0.0, 0), frente_cor="#f3f0ea", rug_mult=0.6)
    bolo = ph("strawberry_chocolate_cake", loc=(0.02, -0.06, 0.92))
    assentar(bolo, 0.92)
    j = pessoa("jessica", mais_roupa=JEANS)
    j.por((-0.12, 0.46, 0), giro=-12)
    a, b = limites(bolo)
    topo_bolo = b.z
    ik(j, "r", (-0.17, 0.12, topo_bolo + 0.07), polo=(-0.3, 0.2, -1.0))
    ik(j, "l", (0.07, 0.16, 0.95), polo=(0.3, 0.2, -1.0))
    fechar_mao(j, "r", curva=45, polegar=20)
    fechar_mao(j, "l", curva=25, polegar=10)
    girar(j, "spine_02", "X", 10)
    girar(j, "head", "X", 12)
    morango((-0.17, 0.08, topo_bolo + 0.06), tam=1.4, folhas=True, rot=(0.3, 0, 0))
    # luz da cozinha e do quarto
    luz("AREA", (-0.2, -0.3, 2.4), (-0.2, 0.3, 0.9), energia=160, tam=0.8, cor="#ffe2b8")
    luz("POINT", (0.6, 2.4, 2.5), energia=6, cor="#8a3cff", sombra_macia=0.3)
    camera((0.12, -0.78, 1.45), (0.33, 3.4, 1.0), lente=26, fstop=8.0, foco=(0.0, 0.3, 1.2))
    render("VID_20261121_221034.mp4", 1080, 1920, exposicao=0.2)


# ------------------------------------------------------------------ moto na concessionária

@cena("IMG_20261118_101233.jpg")
def moto_concessionaria():
    limpar(com_gente=True)
    hdri("cinema_lobby", forca=1.0, rot=math.radians(-20))
    piso = mat_pbr("piso_loja", "marble_tiles", escala=0.4, proj="FLAT", rug_mult=0.35, tinta="#e8e8e8")
    chao(m=piso, tam=30, fade=(5, 11))
    moto((0, 0, 0), giro=-35, inclina=-4, laco=True)
    # plaquinha ENTREGA no chão, em pé (cavalete de duas faces)
    im = tex("entrega")
    for s in (1, -1):
        pl = plano("entrega", 0.5, 0.28, (0.15 + 0.0, -0.95, 0.15), (math.radians(s * 15), 0, math.radians(-10)), mat_img("entrega_img", im, rug=0.4))
        pl.location.y += s * 0.035
    v = pessoa("nelson", sufixo="_vendedor", anos=34, peso=0.5, cabelo="short04", cor_cabelo="#1a120d", sorriso=0.9, sorriso_aberto=True,
               roupa=[("namuhekam_male_polo_shirt", "lisa", ["#1d3557"])], mais_roupa=PRETO_CALCA)
    v.por((-1.7, 2.6, 0), giro=200)
    luz("AREA", (1.5, -2.0, 3.0), (0, 0, 0.6), energia=400, tam=3.0, cor="#fff6ea")
    camera((1.05, -1.75, 1.2), (-0.1, 0.2, 0.7), lente=26, fstop=4.0, foco=(0.2, -0.1, 0.75))
    render("IMG_20261118_101233.jpg", 1080, 1080)
