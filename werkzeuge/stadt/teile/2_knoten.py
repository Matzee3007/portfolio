# ------------------------------------------------------------------ Hilfen: Knoten
class NB:
    def __init__(self, name):
        self.m = bpy.data.materials.new(name)
        self.m.use_nodes = True
        self.nt = self.m.node_tree
        for n in list(self.nt.nodes):
            self.nt.nodes.remove(n)
        self.out = self.nt.nodes.new('ShaderNodeOutputMaterial')

    def n(self, t, **kw):
        node = self.nt.nodes.new(t)
        for k, v in kw.items():
            if hasattr(node, k) and not k[0].isupper():
                setattr(node, k, v)
            else:
                self.set(node.inputs[k], v)
        return node

    def set(self, sock, v):
        if hasattr(v, 'is_linked') or hasattr(v, 'links'):
            self.nt.links.new(v, sock)
        elif isinstance(v, (tuple, list)):
            sock.default_value = tuple(v) + ((1.0,) if len(v) == 3 and len(sock.default_value) == 4 else ())
        else:
            sock.default_value = v

    def L(self, a, b):
        self.nt.links.new(a, b)

    def math(self, op, a, b=None, clamp=False):
        node = self.nt.nodes.new('ShaderNodeMath')
        node.operation = op
        node.use_clamp = clamp
        self.set(node.inputs[0], a)
        if b is not None:
            self.set(node.inputs[1], b)
        return node.outputs[0]

    def bsdf(self, **kw):
        return self.n('ShaderNodeBsdfPrincipled', **kw)

    def emit(self, col, strength):
        return self.n('ShaderNodeEmission', Color=col, Strength=strength)

    def mix(self, fac, a, b):
        m = self.n('ShaderNodeMixShader')
        self.set(m.inputs[0], fac)
        self.L(a, m.inputs[1])
        self.L(b, m.inputs[2])
        return m.outputs[0]

    def add(self, a, b):
        m = self.n('ShaderNodeAddShader')
        self.L(a, m.inputs[0])
        self.L(b, m.inputs[1])
        return m.outputs[0]

    def done(self, surf=None, vol=None):
        if surf is not None:
            self.L(surf, self.out.inputs['Surface'])
        if vol is not None:
            self.L(vol, self.out.inputs['Volume'])
        return self.m

    def uv(self):
        tc = self.n('ShaderNodeTexCoord')
        sp = self.n('ShaderNodeSeparateXYZ')
        self.L(tc.outputs['UV'], sp.inputs[0])
        return sp.outputs[0], sp.outputs[1], tc

    def objrand(self):
        return self.n('ShaderNodeObjectInfo').outputs['Random']

    def wnoise(self, x, y, z):
        c = self.n('ShaderNodeCombineXYZ')
        self.set(c.inputs[0], x); self.set(c.inputs[1], y); self.set(c.inputs[2], z)
        w = self.n('ShaderNodeTexWhiteNoise', noise_dimensions='3D')
        self.L(c.outputs[0], w.inputs['Vector'])
        return w

