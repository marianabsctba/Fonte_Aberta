# Objetos modelados por código para as fotos (monitor, teclado, caneca, fone, potes, etc.).
import math, random
from mathutils import Vector
from lib import *


# ------------------------------------------------------------------ escritório / setup

def mesa(larg=1.6, prof=0.7, alt=0.75, m=None, pes=True, cor_pe="#1a1a1c", espessura=0.03):
    m = m or mat_pbr("tampo", "dark_wooden_planks", escala=1.2, rug_mult=0.9)
    t = caixa("tampo", (larg, prof, espessura), (0, 0, alt - espessura / 2), m, bevel=0.003)
    if pes:
        mp = mat("pe_mesa", cor_pe, rug=0.4, metal=0.8)
        for sx in (-1, 1):
            for sy in (-1, 1):
                caixa("pe", (0.045, 0.045, alt - espessura), (sx * (larg / 2 - 0.06), sy * (prof / 2 - 0.06), (alt - espessura) / 2), mp, bevel=0.004)
    return t


def monitor(tela_png, loc, giro=0.0, larg=0.597, alt=0.336, forca=2.0, queixo=0.022, borda=0.008, altura_pe=0.11, cor="#151518", base_tipo="oval", nome="monitor"):
    """Monitor com moldura chanfrada, tela emissiva, pescoço e base. loc = centro da base sobre a mesa."""
    x, y, z = loc
    mc = mat("moldura_" + nome, cor, rug=0.35)
    W = larg + 2 * borda
    H = alt + borda + queixo
    zc = z + altura_pe + H / 2
    raiz = bpy.data.objects.new(nome, None); ligar(raiz)
    raiz.location = (x, y, 0); raiz.rotation_euler = (0, 0, math.radians(giro))
    corpo = caixa(nome + "_corpo", (W, 0.022, H), (0, 0, zc), mc, bevel=0.004)
    tras = caixa(nome + "_tras", (W * 0.6, 0.05, H * 0.55), (0, 0.03, zc), mc, bevel=0.02, segs=4)
    tela = plano(nome + "_tela", larg, alt, (0, -0.0115, z + altura_pe + queixo + alt / 2), (0, 0, 0), mat_tela(nome + "_tela", tela_png, forca))
    pescoco = caixa(nome + "_pesc", (0.06, 0.025, altura_pe + H * 0.35), (0, 0.065, z + (altura_pe + H * 0.35) / 2), mc, bevel=0.006)
    if base_tipo == "oval":
        b = cilindro(nome + "_base", 0.13, 0.014, (0, 0.05, z + 0.007), mc, bevel=0.005)
        b.scale = (1.0, 0.7, 1.0)
    else:
        caixa(nome + "_base", (0.24, 0.17, 0.012), (0, 0.05, z + 0.006), mc, bevel=0.005)
    for o in (corpo, tras, tela, pescoco) + tuple(o for o in bpy.data.objects if o.name.startswith(nome + "_base")):
        if o.parent is None and o is not raiz:
            o.parent = raiz
    atualizar()
    info = dict(raiz=raiz, zc=zc, W=W, H=H, frente=-0.0115, z_tela0=z + altura_pe + queixo, larg=larg, alt=alt)
    return info


def adesivo(png, larg, loc_local, raiz, rot_y=0.0, nome="adesivo"):
    """Adesivo plano colado (levemente à frente da superfície), filho de raiz."""
    ob = plano_img(nome, png, larg, loc_local, (0, rot_y, 0), alfa=True, rug=0.35)
    ob.parent = raiz
    return ob


LINHAS_TECLADO = [
    [("Esc", 1), (None, 1)] + [(f"F{i}", 1) for i in range(1, 5)] + [(None, 0.5)] + [(f"F{i}", 1) for i in range(5, 9)] + [(None, 0.5)] + [(f"F{i}", 1) for i in range(9, 13)],
    [("'", 1)] + [(c, 1) for c in "1234567890-="] + [("⌫", 2)],
    [("Tab", 1.5)] + [(c, 1) for c in "QWERTYUIOP´["] + [("", 1.5)],
    [("Caps", 1.75)] + [(c, 1) for c in "ASDFGHJKLÇ~"] + [("]", 1), ("Enter", 1.25)],
    [("Shift", 1.25), ("\\", 1)] + [(c, 1) for c in "ZXCVBNM,.;"] + [("Shift", 2.75)],
    [("Ctrl", 1.25), ("", 1.25), ("Alt", 1.25), ("", 6.25), ("AltGr", 1.25), ("", 1.25), ("", 1.25), ("Ctrl", 1.25)],
]


def teclado(loc, giro=0.0, cor_tecla="#26272b", cor_destaque="#7e3ac4", cor_legenda="#d8d8dc", cor_base="#1b1b1e", legendas=True, nome="teclado"):
    u = 0.0191
    x0, y0, z0 = loc
    raiz = bpy.data.objects.new(nome, None); ligar(raiz)
    raiz.location = loc; raiz.rotation_euler = (0, 0, math.radians(giro))
    largura = 18.6 * u
    profund = 6.6 * u
    mb = mat("base_tec", cor_base, rug=0.45, metal=0.3)
    b = caixa("tec_base", (largura, profund, 0.022), (largura / 2 - 0.5 * u, -profund / 2 + 0.4 * u, 0.011), mb, bevel=0.004)
    b.parent = raiz
    mt = mat("tecla", cor_tecla, rug=0.55)
    md = mat("tecla_dest", cor_destaque, rug=0.5)
    ml = mat("legenda", cor_legenda, rug=0.5, emis=cor_legenda, forca=0.05)
    # tecla-modelo: caixa afunilada com chanfro
    def tecla(w, x, y, m):
        bm = bmesh.new()
        bmesh.ops.create_cube(bm, size=1.0)
        for v in bm.verts:
            v.co.x *= (w * u - 0.0016); v.co.y *= (u - 0.0016); v.co.z *= 0.0085
            if v.co.z > 0:
                v.co.x *= (1 - 0.0045 / (w * u)); v.co.y *= 0.76
        me = bpy.data.meshes.new("tecla"); bm.to_mesh(me); bm.free()
        ob = ligar(bpy.data.objects.new("tecla", me))
        ob.location = (x, y, 0.022 + 0.004)
        me.materials.append(m)
        chanfro(ob, 0.0012, 2)
        ob.parent = raiz
        return ob
    for r, linha in enumerate(LINHAS_TECLADO):
        x = 0.0
        y = -r * u * (1.0 if r else 1.25) - (0.25 * u if r else 0)
        for leg, w in linha:
            if leg is None:
                x += w * u
                continue
            cx = x + w * u / 2 - 0.5 * u
            dest = leg in ("Esc", "Enter")
            tecla(w, cx, y, md if dest else mt)
            if legendas and leg and len(leg) <= 5:
                t = texto(leg, 0.0042 if len(leg) == 1 else 0.0028, (cx - w * u * 0.18 if len(leg) > 1 else cx, y + 0.002, 0.022 + 0.0128), (0, 0, 0), ml, alinh="CENTER")
                t.parent = raiz
            x += w * u
    # bloco de navegação e setas
    for r, ys in enumerate([0, 1, 2]):
        for c in range(3):
            tecla(1, (15.75 + c) * u, -(r + 1) * u - 0.25 * u, mt)
    tecla(1, 16.75 * u, -4 * u - 0.25 * u, mt)
    for c in range(3):
        tecla(1, (15.75 + c) * u, -5 * u - 0.25 * u, mt)
    atualizar()
    return raiz


def caneca(loc, png=None, olhar=None, cor="#f6f4ef", r=0.042, h=0.098, cafe=True, nome="caneca", alca=True):
    """Caneca de cerâmica: casca externa com estampa (u=0.5 voltado para 'olhar'), borda e interior lisos, alça."""
    mc = mat("ceramica_" + nome, cor, rug=0.18, coat=0.3)
    me = mat_img("estampa_" + nome, png, rug=0.18, coat=0.3) if png else mc
    ext = [(0.0, 0.0), (r * 0.86, 0.0), (r * 0.95, 0.003), (r, 0.012), (r, h * 0.5), (r * 1.01, h - 0.003)]
    raiz = bpy.data.objects.new(nome, None); ligar(raiz)
    raiz.location = loc
    a = torno(nome + "_ext", ext[3:], (0, 0, 0), me, segs=96)
    b = torno(nome + "_base", ext[:4], (0, 0, 0), mc, segs=96)
    ri = r - 0.004
    intp = [(r * 1.01, h - 0.003), (r * 0.995, h), (ri, h - 0.002), (ri, 0.012), (ri * 0.9, 0.008), (0.0, 0.008)]
    c = torno(nome + "_int", intp, (0, 0, 0), mc, segs=96)
    for o in (a, b, c):
        o.parent = raiz
    if cafe:
        cf = cilindro(nome + "_cafe", ri - 0.0005, 0.002, (0, 0, h * 0.72), mat("cafe", "#2a1408", rug=0.05, coat=1.0), verts=64)
        cf.parent = raiz
    if alca:
        pts = [(0, -r + 0.002, h * 0.78), (0, -r - 0.022, h * 0.8), (0, -r - 0.034, h * 0.55), (0, -r - 0.026, h * 0.3), (0, -r + 0.002, h * 0.25)]
        al = tubo(nome + "_alca", pts, 0.0065, mc)
        al.data.bevel_resolution = 6
        al.parent = raiz
        al.scale = (1.0, 1.0, 1.0)
        al.data.splines[0].order_u = 3
        # alça de lado (a estampa fica de frente)
    if olhar is not None:
        d = Vector(olhar) - Vector(loc)
        ang = math.atan2(d.y, d.x)
        raiz.rotation_euler = (0, 0, ang - math.pi)
        # a alça fica em -Y local, a 90 graus da estampa
    atualizar()
    return raiz


def fone(loc, giro=0.0, cor="#18181b", nome="fone"):
    """Headset pendurado: arco por cima (apoiado em loc) e conchas caindo dos dois lados."""
    m = mat(nome, cor, rug=0.35)
    alm = mat(nome + "_alm", "#2b2b30", rug=0.9)
    raiz = bpy.data.objects.new(nome, None); ligar(raiz)
    raiz.location = loc; raiz.rotation_euler = (0, 0, math.radians(giro))
    pts = []
    for i in range(15):
        a = math.pi * i / 14
        pts.append((0.085 * math.cos(a), 0.0, -0.10 + 0.10 * math.sin(a) + 0.0))
    arco = tubo(nome + "_arco", pts, 0.009, m); arco.parent = raiz
    arco.scale = (1, 2.4, 1)
    for s in (1, -1):
        cp = cilindro(nome + "_concha", 0.045, 0.03, (s * 0.092, 0, -0.135), m, rot=(0, math.pi / 2, 0), bevel=0.008)
        cp.parent = raiz
        al = torno(nome + "_almof", [(0.0, 0.0), (0.03, 0.0), (0.044, 0.004), (0.046, 0.012), (0.04, 0.02), (0.0, 0.02)], (s * 0.08, 0, -0.135), alm, rot=(0, -s * math.pi / 2, 0))
        al.parent = raiz
    atualizar()
    return raiz


def gancho(loc, cor="#2a2a2e"):
    m = mat("gancho", cor, rug=0.3, metal=0.7)
    x, y, z = loc
    tubo("gancho", [(x, y, z), (x, y - 0.02, z - 0.01), (x, y - 0.06, z - 0.005), (x, y - 0.075, z + 0.015)], 0.006, m, tipo="POLY")
    caixa("gancho_presilha", (0.03, 0.05, 0.05), (x, y + 0.02, z + 0.02), m, bevel=0.004)


def mousepad(loc, dims=(0.9, 0.38), cor="#1d1e22"):
    return caixa("mousepad", (dims[0], dims[1], 0.003), (loc[0], loc[1], loc[2] + 0.0015), mat_ruido("pad", cor, "#26272c", escala=900, rug=0.85), bevel=0.0012, segs=2)


def mouse(loc, giro=0.0, cor="#1c1c1f"):
    m = mat("mouse", cor, rug=0.4)
    ob = esfera("mouse", 0.03, loc, m, esc=(1.05, 1.9, 0.75))
    ob.location.z += 0.012
    ob.rotation_euler = (0, 0, math.radians(giro))
    return ob


def parede(loc, larg, alt, rot_z=0.0, m=None, textura="painted_plaster_wall", tinta=None, escala=1.5):
    m = m or mat_pbr("parede", textura, escala=escala, tinta=tinta, nor=0.4, proj="BOX")
    p = plano("parede", larg, alt, loc, (0, 0, rot_z), m)
    return p


def fita_led(p0, p1, cor, forca=20, raio=0.004):
    return tubo("led", [p0, p1], raio, mat("led", cor, emis=cor, forca=forca), tipo="POLY")


# ------------------------------------------------------------------ comida e cozinha

def pote_vidro(loc, r=0.035, h=0.085, camadas=None, morangos=2, fita=None, tampa=False, nome="pote", seed=0):
    """Pote de vidro com camadas de doce (lista de (altura, material)) e morangos por cima."""
    rnd = random.Random(seed)
    raiz = bpy.data.objects.new(nome, None); ligar(raiz); raiz.location = loc
    vidro = mat_vidro("vidro", ior=1.47)
    e = 0.0022
    perfil = [(0, 0), (r - 0.004, 0), (r, 0.004), (r, h - 0.004), (r - 0.001, h), (r - e, h - 0.002), (r - e, e + 0.003), (r - e - 0.003, e), (0, e)]
    v = torno(nome + "_vidro", perfil, (0, 0, 0), vidro, segs=72); v.parent = raiz
    z = e
    ri = r - e - 0.0004
    for alt, m in (camadas or []):
        perf = [(0, z), (ri - 0.002, z), (ri, z + 0.002), (ri, z + alt - 0.001), (ri * 0.96, z + alt), (0, z + alt + rnd.uniform(0.0, 0.002))]
        c = torno(nome + "_camada", perf, (0, 0, 0), m, segs=64); c.parent = raiz
        deformar_ruido(c, 0.0012, 0.01)
        z += alt
    for i in range(morangos):
        a = rnd.uniform(0, 2 * math.pi)
        rr = rnd.uniform(0, ri * 0.45)
        mo = morango((math.cos(a) * rr, math.sin(a) * rr, z + 0.004), tam=rnd.uniform(0.85, 1.1), metade=True, rot=(rnd.uniform(-0.4, 0.4), rnd.uniform(-0.4, 0.4), rnd.uniform(0, 6)))
        mo.parent = raiz
    if fita:
        f = torno(nome + "_fita", [(r + 0.0006, h * 0.66), (r + 0.0012, h * 0.68), (r + 0.0012, h * 0.76), (r + 0.0006, h * 0.78)], (0, 0, 0), fita, segs=72)
        f.parent = raiz
        laco(Vector((0, -r - 0.002, h * 0.72)), fita, raiz, tam=0.016)
    atualizar()
    return raiz


def laco(pos, m, raiz, tam=0.02, rot_z=0.0):
    x, y, z = pos
    for s in (1, -1):
        pts = [(x, y, z), (x + s * tam * 0.6, y - 0.004, z + tam * 0.45), (x + s * tam * 1.1, y - 0.004, z + tam * 0.2), (x + s * tam * 1.0, y - 0.004, z - tam * 0.25), (x + s * tam * 0.4, y - 0.002, z - tam * 0.1), (x, y, z)]
        t = tubo("laco", pts, tam * 0.13, m, tipo="NURBS"); t.data.bevel_resolution = 2; t.scale = (1, 1, 1)
        t.data.bevel_mode = "ROUND"
        t.parent = raiz
        p = tubo("ponta", [(x, y - 0.001, z), (x + s * tam * 0.4, y - 0.004, z - tam * 0.7), (x + s * tam * 0.6, y - 0.003, z - tam * 1.1)], tam * 0.12, m)
        p.parent = raiz
    n = esfera("no_laco", tam * 0.18, (x, y - 0.002, z), m); n.parent = raiz


_MAT_MORANGO = {}


def mat_morango():
    try:
        _MAT_MORANGO["m"].name
    except (KeyError, ReferenceError):
        _MAT_MORANGO.clear()
    if "m" not in _MAT_MORANGO:
        m = bpy.data.materials.new("morango"); m.use_nodes = True
        nt = m.node_tree; p = nt.nodes["Principled BSDF"]
        tc = nt.nodes.new("ShaderNodeTexCoord")
        vo = nt.nodes.new("ShaderNodeTexVoronoi"); vo.inputs["Scale"].default_value = 260
        nt.links.new(tc.outputs["Object"], vo.inputs["Vector"])
        mr = nt.nodes.new("ShaderNodeMapRange"); mr.inputs["From Min"].default_value = 0.0; mr.inputs["From Max"].default_value = 0.18
        nt.links.new(vo.outputs["Distance"], mr.inputs["Value"])
        mx = nt.nodes.new("ShaderNodeMix"); mx.data_type = "RGBA"
        nt.links.new(mr.outputs[0], mx.inputs[0])
        mx.inputs[6].default_value = C("#e8c84a"); mx.inputs[7].default_value = C("#c4101c")
        nt.links.new(mx.outputs[2], p.inputs["Base Color"])
        p.inputs["Roughness"].default_value = 0.25
        p.inputs["Coat Weight"].default_value = 0.4
        p.inputs["Subsurface Weight"].default_value = 0.2
        bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = 0.4; bp.invert = True
        nt.links.new(mr.outputs[0], bp.inputs["Height"]); nt.links.new(bp.outputs[0], p.inputs["Normal"])
        _MAT_MORANGO["m"] = m
        _MAT_MORANGO["corte"] = mat_ruido("morango_corte", "#f3b8b8", "#c8202c", escala=60, rug=0.3, sss=0) if False else mat("morango_corte", "#e2575f", rug=0.3, sss=0.3)
        _MAT_MORANGO["folha"] = mat("folha", "#3f7a2a", rug=0.5)
    return _MAT_MORANGO


def morango(loc, tam=1.0, metade=False, rot=(0, 0, 0), folhas=False):
    M = mat_morango()
    s = 0.012 * tam
    perfil = [(0, -s * 1.6), (s * 0.35, -s * 1.45), (s * 0.7, -s * 1.0), (s * 0.95, -s * 0.3), (s * 0.95, s * 0.2), (s * 0.7, s * 0.55), (s * 0.3, s * 0.7), (0, s * 0.72)]
    ob = torno("morango", perfil, loc, M["m"], segs=24 if not metade else 24, ang_total=2 * math.pi if not metade else math.pi)
    ob.rotation_euler = rot
    if metade:
        # face de corte
        verts = [(0, 0, z) for _, z in perfil]
        face = [(r, 0, z) for r, z in perfil] + [(-r, 0, z) for r, z in reversed(perfil)]
        cf = malha("morango_corte", face, [list(range(len(face)))], M["corte"])
        cf.parent = ob
    if folhas:
        for k in range(6):
            a = k * math.pi / 3
            t = tubo("sepala", [(0, 0, s * 0.7), (math.cos(a) * s * 0.5, math.sin(a) * s * 0.5, s * 0.8), (math.cos(a) * s * 0.9, math.sin(a) * s * 0.9, s * 0.6)], s * 0.12, M["folha"])
            t.parent = ob
    return ob


def bancada(larg, prof, alt, textura="marble_01", escala=1.0, loc=(0, 0, 0), tinta=None, rug_mult=1.0, espessura=0.04, frente_cor=None):
    m = mat_pbr("bancada_" + textura, textura, escala=escala, tinta=tinta, rug_mult=rug_mult, proj="BOX")
    t = caixa("bancada", (larg, prof, espessura), (loc[0], loc[1], alt - espessura / 2), m, bevel=0.003)
    if frente_cor:
        caixa("armario", (larg - 0.02, prof - 0.05, alt - espessura), (loc[0], loc[1] + 0.02, (alt - espessura) / 2), mat("armario", frente_cor, rug=0.4), bevel=0.004)
    return t


# ------------------------------------------------------------------ movidos das cenas (usados também nas cenas com gente)

def porta(loc, giro=0.0, abertura=0.0, larg=0.82, alt=2.1, cor="#eceae4", nome="porta", macaneta_lado=1):
    """Porta de giro com batente. loc = centro do vão no chão; abertura em graus (para dentro, +Y)."""
    x, y, z = loc
    raiz = bpy.data.objects.new(nome, None); ligar(raiz); raiz.location = loc; raiz.rotation_euler = (0, 0, math.radians(giro))
    mb = mat("batente_" + nome, cor, rug=0.45)
    for sx in (-1, 1):
        b = caixa(nome + "_bat", (0.07, 0.14, alt + 0.07), (sx * (larg / 2 + 0.035), 0, (alt + 0.07) / 2), mb, bevel=0.004); b.parent = raiz
    b = caixa(nome + "_bat", (larg + 0.14, 0.14, 0.07), (0, 0, alt + 0.035), mb, bevel=0.004); b.parent = raiz
    dob = bpy.data.objects.new(nome + "_dobradica", None); ligar(dob); dob.parent = raiz
    dob.location = (-larg / 2, 0.0, 0); dob.rotation_euler = (0, 0, math.radians(-abertura))
    mf = mat("folha_" + nome, cor, rug=0.38, coat=0.1)
    f = caixa(nome + "_folha", (larg - 0.006, 0.036, alt - 0.01), (larg / 2, 0, alt / 2), mf, bevel=0.003); f.parent = dob
    for zc, h in ((alt * 0.72, alt * 0.38), (alt * 0.27, alt * 0.42)):
        for sy in (-1, 1):
            pn = caixa(nome + "_painel", (larg * 0.68, 0.006, h), (larg / 2, sy * 0.019, zc), mf, bevel=0.003, segs=2); pn.parent = dob
    mm = mat("macaneta", "#b8b8bc", rug=0.25, metal=1.0)
    for sy in (-1, 1):
        ro = cilindro(nome + "_roseta", 0.026, 0.01, (larg - 0.07, sy * 0.023, 1.0), mm, rot=(math.pi / 2, 0, 0)); ro.parent = dob
        al = tubo(nome + "_alavanca", [(larg - 0.07, sy * 0.028, 1.0), (larg - 0.07, sy * 0.05, 1.0), (larg - 0.18, sy * 0.055, 1.0)], 0.009, mm, tipo="POLY"); al.parent = dob
    atualizar()
    return raiz, dob



def parede_com_vao(y, x_vao, larg_vao, alt_vao, larg_total=4.0, alt_total=2.7, m=None, esp=0.12):
    m = m or mat_pbr("parede_v", "painted_plaster_wall", escala=1.3, tinta="#d9d4cb", nor=0.3)
    xe = x_vao - larg_vao / 2; xd = x_vao + larg_vao / 2
    caixa("pv_esq", (xe + larg_total / 2, esp, alt_total), ((xe - larg_total / 2) / 2, y, alt_total / 2), m, bevel=0)
    caixa("pv_dir", (larg_total / 2 - xd, esp, alt_total), ((xd + larg_total / 2) / 2, y, alt_total / 2), m, bevel=0)
    caixa("pv_topo", (larg_vao, esp, alt_total - alt_vao), (x_vao, y, (alt_total + alt_vao) / 2), m, bevel=0)



def laje_arred(nome, w, h, esp, raio, m, borda=0.0015, segs=10):
    """Placa retangular de cantos arredondados (celular, crachá): perfil 2D extrudado e chanfrado."""
    pts = []
    for cx, cy, a0 in ((w / 2 - raio, h / 2 - raio, 0), (-w / 2 + raio, h / 2 - raio, 90), (-w / 2 + raio, -h / 2 + raio, 180), (w / 2 - raio, -h / 2 + raio, 270)):
        for k in range(segs + 1):
            a = math.radians(a0 + 90 * k / segs)
            pts.append((cx + raio * math.cos(a), cy + raio * math.sin(a)))
    bm = bmesh.new()
    vb = [bm.verts.new((x, y, 0)) for x, y in pts]
    vt = [bm.verts.new((x, y, esp)) for x, y in pts]
    n = len(pts)
    bm.faces.new(list(reversed(vb))); bm.faces.new(vt)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((vb[i], vb[j], vt[j], vt[i]))
    me = bpy.data.meshes.new(nome); bm.to_mesh(me); bm.free()
    ob = ligar(bpy.data.objects.new(nome, me))
    me.materials.append(m)
    uv = me.uv_layers.new()
    for p in me.polygons:
        for li in p.loop_indices:
            co = me.vertices[me.loops[li].vertex_index].co
            uv.data[li].uv = (co.x / w + 0.5, co.y / h + 0.5)
    if borda:
        chanfro(ob, borda, 3, limite=60)
    return ob



def celular_costas(loc, giro=0.0, cor="#a9c3d9", nome="iphone"):
    """Celular de costas (vidro fosco colorido, ilha de câmera com duas lentes na diagonal e flash)."""
    raiz = bpy.data.objects.new(nome, None); ligar(raiz); raiz.location = loc; raiz.rotation_euler = (0, 0, math.radians(giro))
    w, h, e = 0.0716, 0.1476, 0.0078
    corpo = laje_arred(nome + "_aro", w, h, e, 0.0105, mat("aro_" + nome, cor, rug=0.28, metal=0.6), borda=0.0018); corpo.parent = raiz
    vid = laje_arred(nome + "_vidro", w - 0.0012, h - 0.0012, 0.0004, 0.0099, mat("costas_" + nome, cor, rug=0.42, coat=0.6), borda=0); vid.parent = raiz
    vid.location.z = e - 0.0001
    ilha = laje_arred(nome + "_ilha", 0.031, 0.031, 0.0012, 0.0065, mat("ilha_" + nome, cor, rug=0.08, coat=1.0), borda=0.0006); ilha.parent = raiz
    ilha.location = (-w / 2 + 0.0035 + 0.0155, h / 2 - 0.0035 - 0.0155, e)
    lente = mat("lente_cam", "#0a0c10", rug=0.03, coat=1.0)
    anel = mat("anel_cam", "#c8d5e0", rug=0.2, metal=1.0)
    for dx, dy in ((-0.0075, 0.0075), (0.0075, -0.0075)):
        cx, cy = ilha.location.x + dx, ilha.location.y + dy
        a = cilindro(nome + "_anel", 0.0062, 0.0022, (cx, cy, e + 0.0022), anel, bevel=0.0006); a.parent = raiz
        l = cilindro(nome + "_lente", 0.0046, 0.0004, (cx, cy, e + 0.0034), lente); l.parent = raiz
    fl = cilindro(nome + "_flash", 0.0022, 0.0004, (ilha.location.x + 0.0085, ilha.location.y + 0.0085, e + 0.0014), mat("flash", "#f4ecd0", rug=0.3)); fl.parent = raiz
    atualizar()
    return raiz



def mats_doces():
    return dict(
        massa=mat_ruido("massa_branca", "#efe6d2", "#d9c9a8", escala=180, rug=0.75, bump=0.35),
        ninho=mat_ruido("creme_ninho", "#fbf6ea", "#f1e6cf", escala=40, rug=0.35, bump=0.08),
        morango=mat_ruido("camada_morango", "#b3121e", "#e0465a", escala=60, rug=0.3, bump=0.3),
        choc=mat_ruido("chocolate", "#3b1d10", "#5a2d17", escala=80, rug=0.35, bump=0.15),
    )



def camadas_ninho(M):
    return [(0.016, M["massa"]), (0.012, M["ninho"]), (0.007, M["morango"]), (0.014, M["massa"]), (0.013, M["ninho"])]



def brigadeiro(loc, m, forma_m, r=0.013, seed=0, granulado=None):
    rnd = random.Random(seed)
    f = torno("forminha", [(0.0, 0.0), (r * 1.05, 0.0), (r * 1.35, r * 0.9), (r * 1.45, r * 1.0)], loc, forma_m, segs=24)
    deformar_ruido(f, 0.0008, 0.004)
    b = esfera("brig", r, (loc[0], loc[1], loc[2] + r * 0.95), m, esc=(1, 1, 0.92), seg=24)
    b.rotation_euler = (0, 0, rnd.uniform(0, 6))
    return b



def peixe(loc, rot_z=0.0, tam=0.14, m=None):
    m = m or mat("escama", "#b8c4cc", rug=0.2, metal=0.6, coat=0.6)
    L = tam
    perf = [(0, 0), (L * 0.06, L * 0.08), (L * 0.11, L * 0.3), (L * 0.1, L * 0.55), (L * 0.06, L * 0.8), (L * 0.025, L * 0.92), (0, L * 0.95)]
    ob = torno("peixe", perf, loc, m, segs=24, rot=(0, math.pi / 2, rot_z))
    ob.scale = (0.45, 1.0, 1.0)
    cauda = malha("cauda", [(0, 0, 0), (-L * 0.18, 0, L * 0.12), (-L * 0.2, 0, -L * 0.1)], [(0, 1, 2)], mat("cauda", "#9aa6ad", rug=0.3, metal=0.4))
    cauda.parent = ob
    cauda.location = (0, 0, L * 0.92)
    cauda.rotation_euler = (0, -math.pi / 2, 0)
    return ob



def pasta_arquivo(loc, cor, giro=0.0, esp=0.012):
    """Pasta de papel cartão com folhas saindo pela borda (capa de baixo, folhas, capa de cima)."""
    x, y, z = loc
    capa = mat("pasta_" + cor, cor, rug=0.7)
    papel = mat("papel", "#f7f6f1", rug=0.85)
    caixa("pasta_baixo", (0.235, 0.32, 0.0012), (x, y, z - esp / 2 + 0.0006), capa, bevel=0.0003, segs=1, rot=(0, 0, giro))
    rnd = random.Random(int(x * 1000 + z * 10000))
    caixa("folhas", (0.21, 0.297, esp - 0.003), (x + 0.018 + rnd.uniform(0, 0.012), y + rnd.uniform(-0.01, 0.01), z), papel, bevel=0.0006, segs=1, rot=(0, 0, giro + rnd.uniform(-0.04, 0.04)))
    caixa("pasta_cima", (0.235, 0.32, 0.0012), (x, y, z + esp / 2 - 0.0006), capa, bevel=0.0003, segs=1, rot=(0, 0, giro + rnd.uniform(-0.02, 0.02)))
    caixa("pasta_aba", (0.02, 0.06, 0.0012), (x - 0.118, y + rnd.uniform(-0.1, 0.1), z + esp / 2 - 0.0006), capa, bevel=0.0003, segs=1, rot=(0, 0, giro))



def calendario_mesa(loc, giro=0.0, png="calendario"):
    raiz = bpy.data.objects.new("calendario", None); ligar(raiz); raiz.location = loc; raiz.rotation_euler = (0, 0, math.radians(giro))
    L, H = 0.30, 0.17
    ang = math.radians(68)
    base = mat("calend_base", "#2b2b2e", rug=0.6)
    # suporte triangular de papelão
    for s in (1, -1):
        p = caixa("calend_suporte", (L, 0.002, H + 0.01), (0, s * 0.032, H / 2 * math.sin(ang)), base, bevel=0.0006, rot=(s * (math.pi / 2 - ang), 0, 0))
        p.parent = raiz
    fol = plano_img("calend_folha", tex(png), L - 0.01, (0, -0.0345, H / 2 * math.sin(ang) + 0.002), (math.pi / 2 - ang - 0.0, 0, 0), alfa=False, rug=0.8)
    fol.rotation_euler = (-(math.pi / 2 - ang), 0, 0)
    fol.parent = raiz
    ferro = mat("espiral", "#9a9aa0", rug=0.3, metal=1.0)
    for k in range(30):
        x = -L / 2 + 0.012 + k * (L - 0.024) / 29
        t = torno("espira", [(0.0042, -0.0008), (0.0048, 0.0), (0.0042, 0.0008)], (x, 0, H * math.sin(ang) + 0.003), ferro, segs=16, rot=(0, math.pi / 2, 0))
        t.parent = raiz
    atualizar()
    return raiz

