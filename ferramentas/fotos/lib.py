# Biblioteca das cenas fotográficas do Fonte Aberta (Blender 4.2, Cycles na CPU).
# Objetos modelados por código (bevel, torno, curvas), materiais PBR, HDRIs e modelos CC0 do Poly Haven,
# câmera de celular e as pessoas do elenco reaproveitadas do gerador dos retratos (ferramentas/retratos/gerar.py).
import bpy, bmesh, math, os, sys, random, glob
from mathutils import Vector, Matrix, Euler, Quaternion

PASTA = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.environ.get("FA_ASSETS", "/opt/fonte-aberta/assets")
TEX = os.path.join(PASTA, "tex")
SAIDA = os.environ.get("FA_SAIDA", os.path.join(PASTA, "saida"))
RETRATOS = os.environ.get("FA_RETRATOS", os.path.join(PASTA, "retratos_gerar.py"))
AMOSTRAS = int(os.environ.get("AMOSTRAS", "128"))
ESCALA = int(os.environ.get("ESCALA", "100"))
os.makedirs(SAIDA, exist_ok=True)


# ------------------------------------------------------------------ registro de cenas

CENAS = {}


def cena(nome):
    def deco(f):
        CENAS[nome] = f
        return f
    return deco


# ------------------------------------------------------------------ cor e cena

def lin(h):
    h = h.lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


def C(h, a=1.0):
    return (*lin(h), a)


def limpar(com_gente=False):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    if com_gente:
        import addon_utils
        addon_utils.enable("bl_ext.user_default.mpfb", default_set=True)


def ligar(ob):
    bpy.context.scene.collection.objects.link(ob)
    return ob


def atualizar():
    bpy.context.view_layer.update()


def suave(ob, ang=35):
    if ob.type != "MESH":
        return ob
    for p in ob.data.polygons:
        p.use_smooth = True
    try:
        ob.data.set_sharp_from_angle(angle=math.radians(ang))
    except Exception:
        pass
    return ob


def chanfro(ob, largura=0.004, segs=3, limite=30):
    m = ob.modifiers.new("chanfro", "BEVEL")
    m.width = largura
    m.segments = segs
    m.limit_method = "ANGLE"
    m.angle_limit = math.radians(limite)
    m.harden_normals = True
    suave(ob, 30)
    return ob


# ------------------------------------------------------------------ materiais

def mat(nome, cor="#808080", rug=0.5, metal=0.0, transm=0.0, ior=1.45, emis=None, forca=0.0, alfa=1.0, coat=0.0, sss=0.0, brilho=None):
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    p = m.node_tree.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = C(cor)
    p.inputs["Roughness"].default_value = rug
    p.inputs["Metallic"].default_value = metal
    p.inputs["Transmission Weight"].default_value = transm
    p.inputs["IOR"].default_value = ior
    p.inputs["Coat Weight"].default_value = coat
    if sss:
        p.inputs["Subsurface Weight"].default_value = sss
        p.inputs["Subsurface Radius"].default_value = (0.8, 0.4, 0.25)
        p.inputs["Subsurface Scale"].default_value = 0.01
    if emis:
        p.inputs["Emission Color"].default_value = C(emis)
        p.inputs["Emission Strength"].default_value = forca
    if alfa < 1:
        p.inputs["Alpha"].default_value = alfa
    if brilho is not None:
        p.inputs["Specular IOR Level"].default_value = brilho
    return m


def mat_vidro(nome, cor="#ffffff", rug=0.02, ior=1.5, sombra="#f2f2f2", coat=0.0):
    """Vidro que deixa a luz passar para dentro (raios de sombra atravessam), sem depender de cáusticas."""
    m = mat(nome, cor, rug=rug, transm=1.0, ior=ior, coat=coat)
    nt = m.node_tree
    p = nt.nodes["Principled BSDF"]
    out = nt.nodes["Material Output"]
    lp = nt.nodes.new("ShaderNodeLightPath")
    tr = nt.nodes.new("ShaderNodeBsdfTransparent"); tr.inputs[0].default_value = C(sombra)
    mx = nt.nodes.new("ShaderNodeMixShader")
    mxs = nt.nodes.new("ShaderNodeMath"); mxs.operation = "MAXIMUM"
    nt.links.new(lp.outputs["Is Shadow Ray"], mxs.inputs[0]); nt.links.new(lp.outputs["Is Diffuse Ray"], mxs.inputs[1])
    nt.links.new(mxs.outputs[0], mx.inputs[0])
    nt.links.new(p.outputs[0], mx.inputs[1]); nt.links.new(tr.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], out.inputs["Surface"])
    return m


def principled(m):
    return m.node_tree.nodes["Principled BSDF"]


def no_img(nt, caminho, cs="sRGB", proj="FLAT", vetor=None, ext="REPEAT", interp="Linear"):
    n = nt.nodes.new("ShaderNodeTexImage")
    n.image = bpy.data.images.load(caminho, check_existing=True)
    n.image.colorspace_settings.name = cs
    n.projection = proj
    n.extension = ext
    n.interpolation = interp
    if proj == "BOX":
        n.projection_blend = 0.25
    if vetor is not None:
        nt.links.new(vetor, n.inputs["Vector"])
    return n


def coord(nt, tipo="UV", escala=(1, 1, 1), rot=(0, 0, 0), desloc=(0, 0, 0)):
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = escala
    mp.inputs["Rotation"].default_value = rot
    mp.inputs["Location"].default_value = desloc
    nt.links.new(tc.outputs[tipo], mp.inputs["Vector"])
    return mp.outputs[0]


def tex(nome):
    return os.path.join(TEX, nome + ".png")


def mat_img(nome, caminho, rug=0.5, emis=0.0, alfa=False, metal=0.0, coat=0.0, escala=(1, 1, 1), ext="REPEAT", brilho=None):
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    nt = m.node_tree
    p = nt.nodes["Principled BSDF"]
    v = coord(nt, "UV", escala)
    im = no_img(nt, caminho, vetor=v, ext=ext)
    nt.links.new(im.outputs["Color"], p.inputs["Base Color"])
    if alfa:
        nt.links.new(im.outputs["Alpha"], p.inputs["Alpha"])
    if emis:
        nt.links.new(im.outputs["Color"], p.inputs["Emission Color"])
        p.inputs["Emission Strength"].default_value = emis
    p.inputs["Roughness"].default_value = rug
    p.inputs["Metallic"].default_value = metal
    p.inputs["Coat Weight"].default_value = coat
    if brilho is not None:
        p.inputs["Specular IOR Level"].default_value = brilho
    return m


def mat_tela(nome, caminho, forca=1.0, rug=0.12, base="#050505"):
    """Tela ligada: emissão da imagem com vidro levemente refletivo por cima."""
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    nt = m.node_tree
    p = nt.nodes["Principled BSDF"]
    v = coord(nt, "UV")
    im = no_img(nt, caminho, vetor=v, ext="EXTEND")
    p.inputs["Base Color"].default_value = C(base)
    p.inputs["Roughness"].default_value = rug
    p.inputs["Coat Weight"].default_value = 0.3
    nt.links.new(im.outputs["Color"], p.inputs["Emission Color"])
    p.inputs["Emission Strength"].default_value = forca
    return m


def mat_pbr(nome, textura, escala=1.0, tinta=None, rug_mult=1.0, nor=1.0, proj="BOX", tipo="Object", rot=0.0, brilho=None, metal=0.0, coat=0.0):
    pasta = os.path.join(ASSETS, "texturas", textura)
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    nt = m.node_tree
    p = nt.nodes["Principled BSDF"]
    v = coord(nt, tipo, (escala, escala, escala), (0, 0, rot))
    cor = glob.glob(os.path.join(pasta, "cor.*"))
    if cor:
        ic = no_img(nt, cor[0], proj=proj, vetor=v)
        if tinta:
            mx = nt.nodes.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.blend_type = "MULTIPLY"
            mx.inputs[0].default_value = 1.0
            nt.links.new(ic.outputs["Color"], mx.inputs[6]); mx.inputs[7].default_value = C(tinta)
            nt.links.new(mx.outputs[2], p.inputs["Base Color"])
        else:
            nt.links.new(ic.outputs["Color"], p.inputs["Base Color"])
    rg = glob.glob(os.path.join(pasta, "rug.*"))
    if rg:
        ir = no_img(nt, rg[0], cs="Non-Color", proj=proj, vetor=v)
        mm = nt.nodes.new("ShaderNodeMath"); mm.operation = "MULTIPLY"; mm.inputs[1].default_value = rug_mult
        mm.use_clamp = True
        nt.links.new(ir.outputs["Color"], mm.inputs[0]); nt.links.new(mm.outputs[0], p.inputs["Roughness"])
    nr = glob.glob(os.path.join(pasta, "nor.*"))
    if nr and nor > 0:
        inr = no_img(nt, nr[0], cs="Non-Color", proj=proj, vetor=v)
        nm = nt.nodes.new("ShaderNodeNormalMap"); nm.inputs["Strength"].default_value = nor
        if proj == "BOX":
            nm.space = "OBJECT" if False else "TANGENT"
        nt.links.new(inr.outputs["Color"], nm.inputs["Color"]); nt.links.new(nm.outputs[0], p.inputs["Normal"])
    if brilho is not None:
        p.inputs["Specular IOR Level"].default_value = brilho
    p.inputs["Metallic"].default_value = metal
    p.inputs["Coat Weight"].default_value = coat
    return m


def mat_ruido(nome, cor1, cor2, escala=20.0, rug=0.5, detalhe=4, bump=0.0, metal=0.0, coat=0.0, tipo="Object"):
    """Material com variação suave entre duas cores (madeira crua, massa, couro etc.)."""
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    nt = m.node_tree
    p = nt.nodes["Principled BSDF"]
    tc = nt.nodes.new("ShaderNodeTexCoord")
    nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = escala; nz.inputs["Detail"].default_value = detalhe
    nt.links.new(tc.outputs[tipo], nz.inputs["Vector"])
    mx = nt.nodes.new("ShaderNodeMix"); mx.data_type = "RGBA"
    nt.links.new(nz.outputs["Fac"], mx.inputs[0])
    mx.inputs[6].default_value = C(cor1); mx.inputs[7].default_value = C(cor2)
    nt.links.new(mx.outputs[2], p.inputs["Base Color"])
    p.inputs["Roughness"].default_value = rug
    p.inputs["Metallic"].default_value = metal
    p.inputs["Coat Weight"].default_value = coat
    if bump:
        bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = bump
        nt.links.new(nz.outputs["Fac"], bp.inputs["Height"]); nt.links.new(bp.outputs[0], p.inputs["Normal"])
    return m


def aplicar(ob, m):
    if ob.type in ("MESH", "CURVE", "FONT"):
        ob.data.materials.clear()
        ob.data.materials.append(m)
    return ob


# ------------------------------------------------------------------ geometria

def malha(nome, verts, faces, m=None):
    me = bpy.data.meshes.new(nome)
    me.from_pydata(verts, [], faces)
    me.update()
    ob = ligar(bpy.data.objects.new(nome, me))
    if m:
        me.materials.append(m)
    return ob


def caixa(nome, dims, loc=(0, 0, 0), m=None, bevel=0.004, segs=3, rot=(0, 0, 0)):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x *= dims[0]; v.co.y *= dims[1]; v.co.z *= dims[2]
    me = bpy.data.meshes.new(nome); bm.to_mesh(me); bm.free()
    ob = ligar(bpy.data.objects.new(nome, me))
    ob.location = loc; ob.rotation_euler = rot
    if m:
        me.materials.append(m)
    # UV simples por projeção cúbica
    uv_cubo(ob)
    if bevel:
        chanfro(ob, bevel, segs)
    return ob


def uv_cubo(ob):
    me = ob.data
    if not me.uv_layers:
        me.uv_layers.new()
    uv = me.uv_layers.active.data
    for p in me.polygons:
        n = p.normal
        ax = max(range(3), key=lambda i: abs(n[i]))
        for li in p.loop_indices:
            co = me.vertices[me.loops[li].vertex_index].co
            if ax == 0:
                u, v = (co.y if n[0] < 0 else -co.y), co.z
            elif ax == 1:
                u, v = (-co.x if n[1] > 0 else co.x), co.z
            else:
                u, v = co.x, (co.y if n[2] > 0 else -co.y)
            uv[li].uv = (u, v)


def uv_frente(ob, x0, x1, z0, z1):
    """UV planar na face frontal (-Y) mapeando o retângulo [x0,x1]x[z0,z1] em 0..1."""
    me = ob.data
    if not me.uv_layers:
        me.uv_layers.new()
    uv = me.uv_layers.active.data
    for p in me.polygons:
        for li in p.loop_indices:
            co = me.vertices[me.loops[li].vertex_index].co
            uv[li].uv = ((co.x - x0) / (x1 - x0), (co.z - z0) / (z1 - z0))


def cilindro(nome, r, h, loc=(0, 0, 0), m=None, rot=(0, 0, 0), verts=48, bevel=0.0, segs=3):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=verts, radius1=r, radius2=r, depth=h)
    me = bpy.data.meshes.new(nome); bm.to_mesh(me); bm.free()
    ob = ligar(bpy.data.objects.new(nome, me))
    ob.location = loc; ob.rotation_euler = rot
    if m:
        me.materials.append(m)
    if bevel:
        chanfro(ob, bevel, segs)
    else:
        suave(ob, 40)
    return ob


def torno(nome, perfil, loc=(0, 0, 0), m=None, segs=64, rot=(0, 0, 0), fechar_base=True, liso=True, ang_total=2 * math.pi):
    """Sólido de revolução. perfil = [(raio, z), ...] de baixo para cima; UV u = ângulo, v = comprimento do perfil."""
    n = len(perfil)
    comp = [0.0]
    for i in range(1, n):
        comp.append(comp[-1] + math.dist(perfil[i - 1], perfil[i]))
    tot = comp[-1] or 1
    cheio = abs(ang_total - 2 * math.pi) < 1e-6
    nseg = segs if cheio else segs + 1
    verts = []
    for j in range(nseg):
        a = ang_total * j / segs
        for r, z in perfil:
            verts.append((r * math.cos(a), r * math.sin(a), z))
    faces, uvs = [], []
    for j in range(segs):
        j2 = (j + 1) % nseg if cheio else j + 1
        for i in range(n - 1):
            faces.append((j * n + i, j2 * n + i, j2 * n + i + 1, j * n + i + 1))
            uvs.append([(j / segs, comp[i] / tot), ((j + 1) / segs, comp[i] / tot), ((j + 1) / segs, comp[i + 1] / tot), (j / segs, comp[i + 1] / tot)])
    me = bpy.data.meshes.new(nome)
    me.from_pydata(verts, [], faces)
    uvl = me.uv_layers.new()
    for f, uvf in zip(me.polygons, uvs):
        for li, u in zip(f.loop_indices, uvf):
            uvl.data[li].uv = u
    me.update()
    bm = bmesh.new(); bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    bm.to_mesh(me); bm.free()
    ob = ligar(bpy.data.objects.new(nome, me))
    ob.location = loc; ob.rotation_euler = rot
    if m:
        me.materials.append(m)
    if liso:
        suave(ob, 50)
    return ob


def esfera(nome, r, loc=(0, 0, 0), m=None, esc=(1, 1, 1), seg=32, rot=(0, 0, 0)):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg // 2, radius=r)
    me = bpy.data.meshes.new(nome); bm.to_mesh(me); bm.free()
    ob = ligar(bpy.data.objects.new(nome, me))
    ob.location = loc; ob.scale = esc; ob.rotation_euler = rot
    if m:
        me.materials.append(m)
    suave(ob, 80)
    return ob


def tubo(nome, pts, raio, m=None, fechada=False, res=4, tipo="NURBS", raios=None, tampa=True):
    cu = bpy.data.curves.new(nome, "CURVE"); cu.dimensions = "3D"
    cu.bevel_depth = raio; cu.bevel_resolution = res; cu.resolution_u = 12
    cu.use_fill_caps = tampa
    sp = cu.splines.new(tipo)
    if tipo == "POLY" or tipo == "NURBS":
        sp.points.add(len(pts) - 1)
        for i, (p, c) in enumerate(zip(sp.points, pts)):
            p.co = (c[0], c[1], c[2], 1)
            if raios:
                p.radius = raios[i]
    if tipo == "NURBS":
        sp.use_endpoint_u = not fechada
        sp.order_u = min(4, len(pts))
    sp.use_cyclic_u = fechada
    ob = ligar(bpy.data.objects.new(nome, cu))
    if m:
        cu.materials.append(m)
    return ob


def plano(nome, larg, alt, loc=(0, 0, 0), rot=(0, 0, 0), m=None):
    w, h = larg / 2, alt / 2
    ob = malha(nome, [(-w, 0, -h), (w, 0, -h), (w, 0, h), (-w, 0, h)], [(0, 1, 2, 3)], m)
    uv = ob.data.uv_layers.new()
    for li, u in zip(ob.data.polygons[0].loop_indices, [(0, 0), (1, 0), (1, 1), (0, 1)]):
        uv.data[li].uv = u
    ob.location = loc; ob.rotation_euler = rot
    return ob


def plano_img(nome, caminho, larg, loc=(0, 0, 0), rot=(0, 0, 0), emis=0.0, alfa=True, rug=0.5, tela=False, alt=None):
    im = bpy.data.images.load(caminho, check_existing=True)
    if alt is None:
        alt = larg * im.size[1] / im.size[0]
    m = mat_tela(nome, caminho, emis) if tela else mat_img(nome, caminho, rug=rug, emis=emis, alfa=alfa, ext="CLIP")
    if alfa and not tela:
        m.blend_method = "HASHED" if hasattr(m, "blend_method") else None
    return plano(nome, larg, alt, loc, rot, m)


def texto(txt, tam, loc=(0, 0, 0), rot=(math.pi / 2, 0, 0), m=None, extr=0.0, alinh="CENTER", fonte=None, bevel=0.0):
    cu = bpy.data.curves.new("txt", "FONT")
    cu.body = txt
    cu.size = tam
    cu.extrude = extr
    cu.bevel_depth = bevel
    cu.align_x = alinh
    cu.align_y = "CENTER"
    if fonte and os.path.exists(fonte):
        cu.font = bpy.data.fonts.load(fonte, check_existing=True)
    ob = ligar(bpy.data.objects.new("txt", cu))
    ob.location = loc; ob.rotation_euler = rot
    if m:
        cu.materials.append(m)
    return ob


def ph(nome, loc=(0, 0, 0), rot=(0, 0, 0), esc=1.0):
    """Importa um modelo do Poly Haven (gltf) sob um Empty; devolve o Empty."""
    arq = glob.glob(os.path.join(ASSETS, "modelos", nome, "*.gltf"))[0]
    antes = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=arq)
    novos = [o for o in bpy.data.objects if o not in antes]
    raiz = bpy.data.objects.new(nome, None)
    ligar(raiz)
    for o in novos:
        if o.parent is None:
            o.parent = raiz
    raiz.location = loc; raiz.rotation_euler = rot; raiz.scale = (esc, esc, esc)
    atualizar()
    return raiz


def limites(raiz):
    pts = []
    objs = [raiz] + list(raiz.children_recursive) if raiz.type == "EMPTY" else [raiz]
    for o in objs:
        if o.type == "MESH":
            pts += [o.matrix_world @ Vector(c) for c in o.bound_box]
    xs, ys, zs = [p.x for p in pts], [p.y for p in pts], [p.z for p in pts]
    return Vector((min(xs), min(ys), min(zs))), Vector((max(xs), max(ys), max(zs)))


def assentar(raiz, z=0.0):
    """Põe a base do objeto na altura z."""
    a, b = limites(raiz)
    raiz.location.z += z - a.z
    atualizar()
    return raiz


def deformar_ruido(ob, forca=0.003, escala=0.05):
    tx = bpy.data.textures.new("rd", "CLOUDS"); tx.noise_scale = escala
    md = ob.modifiers.new("rd", "DISPLACE"); md.texture = tx; md.strength = forca; md.texture_coords = "GLOBAL"
    return md


# ------------------------------------------------------------------ mundo, luz, câmera

def hdri(nome, forca=1.0, rot=0.0, fundo=None, res="4k", cor_fundo=None):
    w = bpy.data.worlds.new("mundo"); bpy.context.scene.world = w
    w.use_nodes = True
    nt = w.node_tree
    bg = nt.nodes["Background"]
    arq = glob.glob(os.path.join(ASSETS, "hdri", f"{nome}_*.hdr"))[0]
    env = nt.nodes.new("ShaderNodeTexEnvironment")
    env.image = bpy.data.images.load(arq, check_existing=True)
    v = coord(nt, "Generated", rot=(0, 0, rot))
    nt.links.new(v, env.inputs["Vector"])
    nt.links.new(env.outputs["Color"], bg.inputs["Color"])
    bg.inputs["Strength"].default_value = forca
    if fundo is not None:
        # o que a câmera vê do HDRI com outra intensidade (sem mudar a luz da cena)
        lp = nt.nodes.new("ShaderNodeLightPath")
        bg2 = nt.nodes.new("ShaderNodeBackground")
        nt.links.new(env.outputs["Color"], bg2.inputs["Color"])
        bg2.inputs["Strength"].default_value = fundo
        mix = nt.nodes.new("ShaderNodeMixShader")
        nt.links.new(lp.outputs["Is Camera Ray"], mix.inputs[0])
        nt.links.new(bg.outputs[0], mix.inputs[1]); nt.links.new(bg2.outputs[0], mix.inputs[2])
        nt.links.new(mix.outputs[0], nt.nodes["World Output"].inputs["Surface"])
    return w


def mundo_cor(cor, forca=1.0):
    w = bpy.data.worlds.new("mundo"); bpy.context.scene.world = w
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = C(cor)
    w.node_tree.nodes["Background"].inputs[1].default_value = forca
    return w


def mirar(ob, alvo):
    d = Vector(alvo) - ob.location
    ob.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()


def luz(tipo, loc, alvo=None, energia=100, tam=0.5, cor="#ffffff", forma="DISK", tam_y=None, sombra_macia=0.05, spot=None):
    ld = bpy.data.lights.new("luz", tipo)
    ld.energy = energia
    ld.color = lin(cor)
    if tipo == "AREA":
        ld.shape = forma; ld.size = tam
        if tam_y:
            ld.size_y = tam_y
    elif tipo in ("POINT", "SPOT"):
        ld.shadow_soft_size = sombra_macia
        if tipo == "SPOT" and spot:
            ld.spot_size = math.radians(spot); ld.spot_blend = 0.4
    ob = ligar(bpy.data.objects.new("luz", ld))
    ob.location = loc
    ob.visible_camera = False
    ob.visible_glossy = tipo == "AREA"
    ob.visible_transmission = False
    if alvo is not None:
        mirar(ob, alvo)
    return ob


def sol(rot, energia=3.0, cor="#fff4e0", ang=1.0):
    ld = bpy.data.lights.new("sol", "SUN"); ld.energy = energia; ld.color = lin(cor); ld.angle = math.radians(ang)
    ob = ligar(bpy.data.objects.new("sol", ld)); ob.rotation_euler = [math.radians(x) for x in rot]
    return ob


def camera(loc, alvo, lente=26, fstop=8.0, foco=None, rolo=0.0, sensor=36.0, shift=(0, 0)):
    cd = bpy.data.cameras.new("cam"); cd.lens = lente; cd.sensor_width = sensor; cd.sensor_fit = "AUTO"
    cd.shift_x, cd.shift_y = shift
    cam = ligar(bpy.data.objects.new("cam", cd))
    cam.location = loc
    mirar(cam, alvo)
    if rolo:
        cam.rotation_euler = (cam.rotation_euler.to_matrix() @ Matrix.Rotation(math.radians(rolo), 3, "Z")).to_euler()
    if fstop:
        cd.dof.use_dof = True
        cd.dof.aperture_fstop = fstop
        cd.dof.focus_distance = (Vector(foco if foco is not None else alvo) - Vector(loc)).length
    bpy.context.scene.camera = cam
    cd.clip_start = 0.01
    return cam


def render(nome, w, h, amostras=None, exposicao=0.0, look="AgX - Base Contrast", ruido_limiar=0.02, desfoque_mov=False):
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = amostras or AMOSTRAS
    sc.cycles.adaptive_threshold = ruido_limiar
    sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 8
    sc.cycles.transparent_max_bounces = 32
    sc.cycles.blur_glossy = 1.0
    sc.cycles.caustics_reflective = False
    sc.cycles.caustics_refractive = False
    sc.render.resolution_x = w
    sc.render.resolution_y = h
    sc.render.resolution_percentage = ESCALA
    sc.view_settings.view_transform = "AgX"
    try:
        sc.view_settings.look = look
    except Exception:
        pass
    sc.view_settings.exposure = exposicao
    sc.render.threads_mode = "FIXED" if os.environ.get("THREADS") else "AUTO"
    if os.environ.get("THREADS"):
        sc.render.threads = int(os.environ["THREADS"])
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGB"
    sc.render.filepath = os.path.join(SAIDA, nome + ".png")
    bpy.ops.render.render(write_still=True)
    print("RENDER", nome)


# ------------------------------------------------------------------ chão que some no HDRI

def chao(textura=None, m=None, tam=40, z=0.0, fade=None, centro=(0, 0), escala=1.0, tinta=None, rug_mult=1.0, nor=1.0):
    """Plano de chão; com fade=(r0, r1) fica transparente entre r0 e r1 (o HDRI aparece depois)."""
    if m is None:
        m = mat_pbr("chao", textura, escala=escala, tinta=tinta, rug_mult=rug_mult, nor=nor, proj="FLAT", tipo="Object")
    ob = plano("chao", tam, tam, (centro[0], centro[1], z), (math.pi / 2, 0, 0), m)
    ob.rotation_euler = (0, 0, 0)
    ob.data.vertices[0].co = (-tam / 2, -tam / 2, 0); ob.data.vertices[1].co = (tam / 2, -tam / 2, 0)
    ob.data.vertices[2].co = (tam / 2, tam / 2, 0); ob.data.vertices[3].co = (-tam / 2, tam / 2, 0)
    if fade:
        nt = m.node_tree
        p = nt.nodes["Principled BSDF"]
        out = nt.nodes["Material Output"]
        tc = nt.nodes.new("ShaderNodeTexCoord")
        ob_empty = bpy.data.objects.new("centro_fade", None); ligar(ob_empty); ob_empty.location = (centro[0], centro[1], z)
        tc.object = ob_empty
        dist = nt.nodes.new("ShaderNodeVectorMath"); dist.operation = "LENGTH"
        nt.links.new(tc.outputs["Object"], dist.inputs[0])
        mr = nt.nodes.new("ShaderNodeMapRange")
        mr.inputs["From Min"].default_value = fade[0]; mr.inputs["From Max"].default_value = fade[1]
        nt.links.new(dist.outputs["Value"], mr.inputs["Value"])
        tr = nt.nodes.new("ShaderNodeBsdfTransparent")
        mx = nt.nodes.new("ShaderNodeMixShader")
        nt.links.new(mr.outputs[0], mx.inputs[0])
        nt.links.new(p.outputs[0], mx.inputs[1]); nt.links.new(tr.outputs[0], mx.inputs[2])
        nt.links.new(mx.outputs[0], out.inputs["Surface"])
    return ob


# ------------------------------------------------------------------ pessoas (gerador dos retratos)

_R = None
MARCA = "# ------------------------------------------------------------------ principal"


def retratos():
    """Carrega as definições do gerador dos retratos (sem rodar o lote dele)."""
    global _R
    if _R is None:
        src = open(RETRATOS, encoding="utf-8").read()
        if MARCA in src:
            src = src.split(MARCA)[0]
        argv = sys.argv
        sys.argv = [argv[0], "--", os.path.join(PASTA, "lixo_retratos")]
        _R = {"__name__": "retratos_fotos", "__file__": RETRATOS}
        exec(compile(src, RETRATOS, "exec"), _R)
        sys.argv = argv
    return _R


class Pessoa:
    def __init__(self, pid, rig, base, md, objs, spec):
        self.id, self.rig, self.base, self.md, self.objs, self.spec = pid, rig, base, md, objs, spec

    def por(self, loc=(0, 0, 0), giro=0.0):
        self.rig.location = loc
        self.rig.rotation_euler = (0, 0, math.radians(giro))
        atualizar()
        return self

    def mundo(self, p):
        return self.rig.matrix_world @ Vector(p)

    def osso(self, nome, ponta=False):
        pb = self.rig.pose.bones[nome]
        return self.rig.matrix_world @ (pb.tail if ponta else pb.head)

    def olhos(self):
        return self.mundo((self.md["ce"] + self.md["cd"]) / 2)


def prender(ob, rig, osso):
    atualizar()
    mw = ob.matrix_world.copy()
    ob.parent = rig
    ob.parent_type = "BONE"
    ob.parent_bone = osso
    atualizar()
    ob.matrix_world = mw


def pessoa(pid, sufixo="", acessorios=True, **over):
    R = retratos()
    s = dict(next(x for x in R["SPECS"] if x["id"] == pid))
    mais = over.pop("mais_roupa", None)
    s.update(over)
    if mais:
        s["roupa"] = list(s["roupa"]) + list(mais)
    antes = set(bpy.data.objects)
    base, rig = R["criar"](s)
    R["pose"](rig, s)
    md = R["medidas"](base, rig)
    if acessorios:
        for chave, fn in (("oculos", lambda v: R["oculos"](md, v)), ("bone", lambda v: R["bone"](md, v, bpy.data.objects.get("cabelo"), base)),
                          ("capuz", lambda v: R["capuz"](base, rig, s["roupa"][0][2][0])), ("headset", lambda v: R["headset"](base, rig, v)),
                          ("cracha", lambda v: R["cracha"](base, rig, v)), ("emblema", lambda v: R["emblema"](base, rig, v)),
                          ("barba", lambda v: R["barba"](base, md, v)), ("bigode", lambda v: R["bigode"](base, md, v))):
            if s.get(chave) and chave in R:
                fn(s[chave])
        extra = R.get("acessorios_extra")
        if extra:
            extra(s, base, rig, md)
    novos = [o for o in bpy.data.objects if o not in antes]
    for o in novos:
        if o is rig or o is base or o.parent is not None:
            continue
        if o.type not in ("MESH", "CURVE"):
            continue
        c = sum((o.matrix_world @ Vector(b) for b in o.bound_box), Vector()) / 8
        prender(o, rig, "head" if c.z > md["zolho"] - 0.09 else "spine_03")
    tag = pid + sufixo
    for o in novos:
        if o.name.split(".")[0] in ("olhos", "cabelo", "sobrancelha", "corpo"):
            o.name = o.name.split(".")[0] + "_" + tag
    rig.name = "rig_" + tag
    return Pessoa(pid, rig, base, md, novos, s)


def girar(p, osso, eixo, graus):
    rig = p.rig if isinstance(p, Pessoa) else p
    pb = rig.pose.bones.get(osso)
    if not pb:
        print("AVISO osso", osso)
        return
    atualizar()
    cab = pb.head.copy()
    ax = Vector(eixo) if not isinstance(eixo, str) else eixo
    R = Matrix.Translation(cab) @ Matrix.Rotation(math.radians(graus), 4, ax) @ Matrix.Translation(-cab)
    pb.matrix = R @ pb.matrix
    atualizar()


def girar_local(p, osso, idx, graus):
    """Gira o osso em torno do próprio eixo local (0=X, 1=Y ao longo do osso, 2=Z)."""
    rig = p.rig if isinstance(p, Pessoa) else p
    pb = rig.pose.bones.get(osso)
    if not pb:
        return
    atualizar()
    eixo = pb.matrix.to_3x3().col[idx].normalized()
    girar(rig, osso, eixo, graus)


def apontar(p, osso, direcao, peso=1.0):
    """Gira o osso (no espaço da armadura: +X esquerda do personagem, -Y frente, +Z cima) para apontar na direção."""
    rig = p.rig if isinstance(p, Pessoa) else p
    pb = rig.pose.bones.get(osso)
    if not pb:
        print("AVISO osso", osso)
        return
    atualizar()
    atual = (pb.tail - pb.head).normalized()
    q = atual.rotation_difference(Vector(direcao).normalized())
    if peso < 1:
        q = Quaternion().slerp(q, peso)
    cab = pb.head.copy()
    R = Matrix.Translation(cab) @ q.to_matrix().to_4x4() @ Matrix.Translation(-cab)
    pb.matrix = R @ pb.matrix
    atualizar()


DEDOS = ("index", "middle", "ring", "pinky")


def fechar_mao(p, lado, curva=60, polegar=25, eixo=0, sinal=1, dedos=DEDOS, por_dedo=None):
    for d in dedos:
        c = (por_dedo or {}).get(d, curva)
        for k, f in ((1, 0.8), (2, 1.0), (3, 0.7)):
            girar_local(p, f"{d}_0{k}_{lado}", eixo, sinal * c * f)
    for k in (1, 2, 3):
        girar_local(p, f"thumb_0{k}_{lado}", eixo, sinal * polegar * (0.5 if k == 1 else 1.0))


def sentar(p, joelho=90, coxa=88, abrir=8):
    for lado, s in (("l", 1), ("r", -1)):
        apontar(p, "thigh_" + lado, (s * math.sin(math.radians(abrir)), -math.sin(math.radians(coxa)), -math.cos(math.radians(coxa))))
        ang = math.radians(coxa - joelho)
        apontar(p, "calf_" + lado, (s * 0.04, -math.sin(ang), -math.cos(ang)))
        apontar(p, "foot_" + lado, (0, -1, -0.35))


def expressao(p, nome, peso):
    """Unidade de expressão do MakeHuman (expression/units/<raça>/<nome>)."""
    R = retratos()
    raca = R["raca_dict"](p.spec["raca"])
    c = os.path.join(R["ALVOS"], "expression", "units", max(raca, key=raca.get), nome + ".target.gz")
    if os.path.exists(c):
        R["TargetService"].load_target(p.base, c, weight=peso, name="exp2_" + nome)
    else:
        print("AVISO expressão", nome)


def humano_simples(pid_ou_spec, **over):
    return pessoa(pid_ou_spec, **over)


def ik(p, lado, alvo, polo=(0.0, 0.6, -1.0), mao=None, mundo=True):
    """IK de dois ossos: põe o punho (cabeça de hand_<lado>) em alvo; o cotovelo aponta para 'polo' (direção na armadura)."""
    rig = p.rig
    atualizar()
    inv = rig.matrix_world.inverted()
    T = inv @ Vector(alvo) if mundo else Vector(alvo)
    ub, lb, hb = rig.pose.bones["upperarm_" + lado], rig.pose.bones["lowerarm_" + lado], rig.pose.bones["hand_" + lado]
    S = ub.head.copy()
    a = (lb.head - ub.head).length
    b = (hb.head - lb.head).length
    d = T - S
    L = min(d.length, (a + b) * 0.999)
    dn = d.normalized()
    pl = Vector(polo).normalized()
    pl = (pl - dn * pl.dot(dn)).normalized()
    cosA = (a * a + L * L - b * b) / (2 * a * L)
    cosA = max(-1, min(1, cosA))
    E = S + dn * (a * cosA) + pl * (a * math.sqrt(max(0, 1 - cosA * cosA)))
    apontar(p, "upperarm_" + lado, E - S)
    atualizar()
    apontar(p, "lowerarm_" + lado, (S + dn * L) - rig.pose.bones["lowerarm_" + lado].head)
    if mao is not None:
        apontar(p, "hand_" + lado, mao)


def ik_perna(p, lado, alvo, polo=(0.0, -1.0, 0.0), mundo=True):
    rig = p.rig
    atualizar()
    inv = rig.matrix_world.inverted()
    T = inv @ Vector(alvo) if mundo else Vector(alvo)
    tb, cb, fb = rig.pose.bones["thigh_" + lado], rig.pose.bones["calf_" + lado], rig.pose.bones["foot_" + lado]
    S = tb.head.copy()
    a = (cb.head - tb.head).length
    b = (fb.head - cb.head).length
    d = T - S
    L = min(d.length, (a + b) * 0.999)
    dn = d.normalized()
    pl = Vector(polo).normalized()
    pl = (pl - dn * pl.dot(dn)).normalized()
    cosA = max(-1, min(1, (a * a + L * L - b * b) / (2 * a * L)))
    E = S + dn * (a * cosA) + pl * (a * math.sqrt(max(0, 1 - cosA * cosA)))
    apontar(p, "thigh_" + lado, E - S)
    atualizar()
    apontar(p, "calf_" + lado, (S + dn * L) - rig.pose.bones["calf_" + lado].head)


def arm(p, pt):
    """Ponto do mundo para o espaço da armadura."""
    return p.rig.matrix_world.inverted() @ Vector(pt)


def novos_desde(antes):
    return [o for o in bpy.data.objects if o not in antes]


def mover(objs, desloc=(0, 0, 0), giro=0.0):
    """Move/gira (em torno de Z na origem) os objetos sem pai da lista."""
    R = Matrix.Translation(desloc) @ Matrix.Rotation(math.radians(giro), 4, "Z")
    for o in objs:
        if o.parent is None:
            o.matrix_world = R @ o.matrix_world
    atualizar()


def altura_pes(p):
    """Menor z (espaço da armadura) dos pés, para assentar a pessoa sentada no chão."""
    atualizar()
    zs = []
    for o in ("foot_l", "foot_r", "ball_l", "ball_r"):
        pb = p.rig.pose.bones.get(o)
        if pb:
            zs += [pb.head.z, pb.tail.z]
    return min(zs) - 0.035


def cadeira_escritorio(loc, giro=0.0, cor="#1c1c1f", encosto=0.45):
    raiz = bpy.data.objects.new("cadeira_esc", None); ligar(raiz); raiz.location = loc; raiz.rotation_euler = (0, 0, math.radians(giro))
    tec = mat_ruido("tecido_cad", cor, "#26262a", escala=600, rug=0.85, bump=0.2)
    met = mat("metal_cad2", "#2a2a2c", rug=0.35, metal=0.8)
    for k in range(5):
        a = k * 2 * math.pi / 5
        tubo("perna", [(0, 0, 0.09), (math.cos(a) * 0.3, math.sin(a) * 0.3, 0.06)], 0.02, met, tipo="POLY").parent = raiz
        esfera("rodizio", 0.025, (math.cos(a) * 0.3, math.sin(a) * 0.3, 0.025), met).parent = raiz
    cilindro("pistao", 0.025, 0.34, (0, 0, 0.26), met).parent = raiz
    caixa("assento", (0.48, 0.46, 0.08), (0, 0, 0.47), tec, bevel=0.03, segs=4).parent = raiz
    caixa("encosto", (0.44, 0.06, encosto), (0, 0.24, 0.58 + encosto / 2), tec, bevel=0.03, segs=4, rot=(math.radians(-8), 0, 0)).parent = raiz
    tubo("haste_enc", [(0, 0.22, 0.47), (0, 0.27, 0.62)], 0.018, met, tipo="POLY").parent = raiz
    atualizar()
    return raiz


def bracos_naturais(p, abre=0.12, frente=0.06, cotovelo=0.18, seed=0):
    """Braços soltos ao lado do corpo, cotovelo levemente dobrado (tira a cara de pose A)."""
    rnd = random.Random(seed)
    for lado, s in (("l", 1), ("r", -1)):
        apontar(p, "upperarm_" + lado, (s * (abre + rnd.uniform(-0.03, 0.03)), -frente, -1.0))
        apontar(p, "lowerarm_" + lado, (s * 0.04, -(cotovelo + rnd.uniform(-0.05, 0.08)), -1.0))
        apontar(p, "hand_" + lado, (s * 0.02, -0.12, -1.0))
        fechar_mao(p, lado, curva=22 + rnd.uniform(-5, 10), polegar=10)
