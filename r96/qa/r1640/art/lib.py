# 공용 도구: 기믹 물건을 한 점씩 모델링해 투명 배경으로 그린다(직교 카메라, 게임과 같은 비스듬한 각도).
import bpy, math, random, os, sys
from mathutils import Vector, Matrix, noise
C=bpy.context
def reset(res=384, samples=48, seed=0):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=samples; s.cycles.use_denoising=True
    s.cycles.seed=seed; s.cycles.max_bounces=5; s.cycles.transparent_max_bounces=8; s.cycles.use_adaptive_sampling=True; s.cycles.adaptive_threshold=.03
    s.render.film_transparent=True; s.render.resolution_x=res; s.render.resolution_y=res; s.render.resolution_percentage=100
    s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'; s.render.threads_mode='FIXED'; s.render.threads=int(os.environ.get('T','3'))
    s.view_settings.view_transform='Standard'; s.view_settings.look='None'
    s.render.use_persistent_data=True
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; bg=w.node_tree.nodes['Background']; bg.inputs[0].default_value=(.16,.19,.23,1); bg.inputs[1].default_value=.55
    return s
def camera(scale=2.6, target=(0,0,1.0), elev=32, azim=0):
    s=bpy.context.scene; cd=bpy.data.cameras.new('cam'); cd.type='ORTHO'; cd.ortho_scale=scale; o=bpy.data.objects.new('cam',cd); s.collection.objects.link(o); s.camera=o
    e=math.radians(elev); a=math.radians(azim); d=8; t=Vector(target)
    o.location=t+Vector((math.sin(a)*math.cos(e)*d, -math.cos(a)*math.cos(e)*d, math.sin(e)*d)); o.rotation_euler=(t-o.location).to_track_quat('-Z','Y').to_euler(); return o
def light(kind,loc,energy,color,size=2.0,target=(0,0,.8)):
    l=bpy.data.lights.new(kind,'AREA' if kind=='area' else 'POINT' if kind=='point' else 'SUN'); l.energy=energy; l.color=color
    if kind=='area': l.size=size
    if kind=='point': l.shadow_soft_size=size
    o=bpy.data.objects.new(kind,l); bpy.context.scene.collection.objects.link(o); o.location=loc
    o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def rig(key=(1,.93,.84),rim=(.45,.62,.85),k=260,r=190,fill=26):
    light('area',(-3.2,-3.4,4.6),k,key,1.6); light('area',(3.4,3.0,3.2),r,rim,1.4); light('area',(2.6,-4,1.2),fill,(.55,.5,.6),3)
# ---------- 재질 ----------
class M:
    def __init__(s,name):
        s.m=bpy.data.materials.new(name); s.m.use_nodes=True; s.t=s.m.node_tree; s.n=s.t.nodes; s.l=s.t.links; s.b=s.n['Principled BSDF']
    def node(s,t,**k):
        n=s.n.new(t)
        for a,v in k.items():
            if a=='inp':
                for q,z in v.items(): n.inputs[q].default_value=z
            else: setattr(n,a,v)
        return n
    def link(s,a,b): s.l.new(a,b)
    def ramp(s,fac,stops):
        r=s.node('ShaderNodeValToRGB'); e=r.color_ramp.elements
        while len(e)>len(stops): e.remove(e[-1])
        while len(e)<len(stops): e.new(.5)
        for q,(p,c) in zip(e,stops): q.position=p; q.color=(*c,1) if len(c)==3 else c
        s.link(fac,r.inputs[0]); return r.outputs[0]
    def mix(s,fac,a,b,mode='MIX'):
        m=s.node('ShaderNodeMix',data_type='RGBA',blend_type=mode)
        for i,v in ((0,fac),(6,a),(7,b)):
            if isinstance(v,(int,float)): m.inputs[i].default_value=v
            elif isinstance(v,tuple): m.inputs[i].default_value=(*v,1) if len(v)==3 else v
            else: s.link(v,m.inputs[i])
        return m.outputs[2]
    def math(s,op,a,b=0.0):
        m=s.node('ShaderNodeMath',operation=op)
        for i,v in ((0,a),(1,b)):
            if isinstance(v,(int,float)): m.inputs[i].default_value=v
            else: s.link(v,m.inputs[i])
        return m.outputs[0]
def hx(h):
    h=h.lstrip('#'); v=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in v)
def edge_mask(m,lo=.5,hi=.62):
    g=m.node('ShaderNodeNewGeometry'); return m.ramp(g.outputs['Pointiness'],[(lo,(0,0,0)),(hi,(1,1,1))])
def ao(m,dist=.35):
    a=m.node('ShaderNodeAmbientOcclusion',samples=6); a.inputs['Distance'].default_value=dist; return m.ramp(a.outputs['AO'],[(0.15,(0,0,0)),(.85,(1,1,1))])
def finish(m,col,rough=.7,bump=None,strength=.5,metal=0.0,dist=.05,spec=.4):
    # 그늘진 틈은 어둡게, 모서리는 밝게: 손그림 느낌의 명암 정리
    c=m.mix(ao(m),m.mix(.78,col,(0,0,0)),col); e=edge_mask(m); c=m.mix(m.math('MULTIPLY',e,.42),c,m.mix(.5,col,(1,.94,.84)))
    m.link(c,m.b.inputs['Base Color']); m.b.inputs['Roughness'].default_value=rough; m.b.inputs['Metallic'].default_value=metal
    m.b.inputs['Specular IOR Level'].default_value=spec
    if bump is not None:
        b=m.node('ShaderNodeBump'); b.inputs['Strength'].default_value=strength; b.inputs['Distance'].default_value=dist; m.link(bump,b.inputs['Height']); m.link(b.outputs[0],m.b.inputs['Normal'])
    return m
def coords(m,scale=(1,1,1),kind='Object'):
    t=m.node('ShaderNodeTexCoord'); p=m.node('ShaderNodeMapping'); p.inputs['Scale'].default_value=scale; m.link(t.outputs[kind],p.inputs[0]); return p.outputs[0]
def nz(m,vec,scale=6,detail=8,rough=.6,dist=0.0,kind='FBM'):
    n=m.node('ShaderNodeTexNoise'); n.noise_type=kind; n.inputs['Scale'].default_value=scale; n.inputs['Detail'].default_value=detail; n.inputs['Roughness'].default_value=rough; n.inputs['Distortion'].default_value=dist; m.link(vec,n.inputs['Vector']); return n.outputs[0]
def vor(m,vec,scale=6,feature='F1',rand=1.0):
    n=m.node('ShaderNodeTexVoronoi',feature=feature); n.inputs['Scale'].default_value=scale; n.inputs['Randomness'].default_value=rand; m.link(vec,n.inputs['Vector']); return n.outputs['Distance']
def emit_add(m,mask,color,strength):
    m.link(m.mix(mask,(0,0,0),color),m.b.inputs['Emission Color']); m.b.inputs['Emission Strength'].default_value=strength
# ---------- 모양 ----------
def obj(name,verts,faces,mat=None,smooth=True):
    me=bpy.data.meshes.new(name); me.from_pydata(verts,[],faces); me.update(); o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o)
    if mat: me.materials.append(getattr(mat,'m',mat))
    if smooth:
        for p in me.polygons: p.use_smooth=True
    return o
def tube(name,pts,radii,mat,seg=20,twist=0.0,shape=None,uvscale=1.0,cap=True):
    # pts: 가운데 선, radii: 굵기. shape(i,ang)->배율 로 단면을 주름지게
    P=[Vector(p) for p in pts]; n=len(P); T=[(P[min(i+1,n-1)]-P[max(i-1,0)]).normalized() for i in range(n)]
    up=Vector((0,0,1)) if abs(T[0].z)<.9 else Vector((0,1,0)); N=(up-T[0]*up.dot(T[0])).normalized(); verts=[]; faces=[]
    uv=[]; L=0
    for i in range(n):
        if i: 
            N=(N-T[i]*N.dot(T[i])).normalized(); L+=(P[i]-P[i-1]).length
        B=T[i].cross(N)
        for j in range(seg):
            a=2*math.pi*j/seg+twist*i/n; k=radii[i]*(shape(i/n,a) if shape else 1); verts.append(P[i]+(N*math.cos(a)+B*math.sin(a))*k)
    for i in range(n-1):
        for j in range(seg): faces.append((i*seg+j,i*seg+(j+1)%seg,(i+1)*seg+(j+1)%seg,(i+1)*seg+j))
    if cap:
        verts.append(P[0]); a=len(verts)-1; verts.append(P[-1]+T[-1]*radii[-1]*.6); b=len(verts)-1
        for j in range(seg): faces.append((a,(j+1)%seg,j)); faces.append((b,(n-1)*seg+j,(n-1)*seg+(j+1)%seg))
    o=obj(name,verts,faces,mat); me=o.data; uvl=me.uv_layers.new(name='UVMap'); acc=[0.0]
    for i in range(1,n): acc.append(acc[-1]+(P[i]-P[i-1]).length)
    for poly in me.polygons:
        vs=[me.loops[li].vertex_index for li in poly.loop_indices]; js=[(v%seg) if v<n*seg else 0 for v in vs]; wrap=max(js)-min(js)>seg/2
        for li,v,j in zip(poly.loop_indices,vs,js):
            i=min(v//seg,n-1); jj=j+seg if (wrap and j<seg/2) else j; uvl.data[li].uv=(jj/seg*uvscale,acc[i])
    return o
def spline(ctrl,n):
    # Catmull-Rom
    P=[Vector(c) for c in ctrl]; P=[P[0]*2-P[1]]+P+[P[-1]*2-P[-2]]; out=[]; seg=len(P)-3
    for i in range(n):
        u=i/(n-1)*seg; k=min(int(u),seg-1); t=u-k; a,b,c,d=P[k:k+4]
        out.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return out
def displace(o,strength,scale,seed=0,ridged=False):
    me=o.data; me.update(); ns=[v.normal.copy() for v in me.vertices]
    for v,nn in zip(me.vertices,ns):
        p=v.co*scale+Vector((seed*3.1,seed*1.7,seed)); h=noise.fractal(p,1.0,2.0,4) if not ridged else 1-abs(noise.fractal(p,1.0,2.0,4))*2
        v.co+=nn*h*strength
    me.update()
def subsurf(o,l=1):
    m=o.modifiers.new('s','SUBSURF'); m.levels=l; m.render_levels=l; return o
def bevel(o,w=.02,seg=2):
    m=o.modifiers.new('b','BEVEL'); m.width=w; m.segments=seg; m.limit_method='ANGLE'; return o
def prim(kind,mat,**k):
    f={'cube':bpy.ops.mesh.primitive_cube_add,'cyl':bpy.ops.mesh.primitive_cylinder_add,'sph':bpy.ops.mesh.primitive_uv_sphere_add,'tor':bpy.ops.mesh.primitive_torus_add,'cone':bpy.ops.mesh.primitive_cone_add,'ico':bpy.ops.mesh.primitive_ico_sphere_add,'plane':bpy.ops.mesh.primitive_plane_add}[kind]
    f(**k); o=bpy.context.object; 
    if mat: o.data.materials.append(getattr(mat,'m',mat))
    for p in o.data.polygons: p.use_smooth=kind not in ('cube','plane')
    return o
def render(path):
    s=bpy.context.scene; s.render.filepath=path; bpy.ops.render.render(write_still=True)

# ---------- 자주 쓰는 재질 ----------
def m_root(dark='#0d0b0c',mid='#2c211e',hi='#6e5a4c',tip='#8f7a68',seed=0.0,fib=46):
    m=M('root'); t=m.node('ShaderNodeTexCoord'); mp=m.node('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(fib,2.4,1); mp.inputs['Location'].default_value=(seed,seed*2,0); m.link(t.outputs['UV'],mp.inputs[0])
    f1=nz(m,mp.outputs[0],1.0,8,.62,.35); o=coords(m,(1,1,1)); n2=nz(m,o,7,7,.62); n3=nz(m,o,2.2,3,.5)
    h=m.math('ADD',m.math('MULTIPLY',f1,.9),m.math('MULTIPLY',n2,.5))
    col=m.ramp(m.math('MULTIPLY',h,.72),[(.30,hx(dark)),(.47,hx(mid)),(.60,hx(hi)),(.72,hx(tip))]); col=m.mix(m.ramp(n3,[(.42,(0,0,0)),(.68,(.55,.55,.55))]),col,m.mix(.5,col,hx('#3a2030')))
    return finish(m,col,.58,h,1.0,dist=.045,spec=.45)
def m_glow(a='#3a0a10',b='#D12835',c='#ff8a5a',strength=2.2,scale=9):
    m=M('glow'); v=coords(m); n=nz(m,v,scale,4,.5); col=m.ramp(n,[(.3,hx(a)),(.55,hx(b)),(.8,hx(c))]); m.link(col,m.b.inputs['Base Color']); m.link(col,m.b.inputs['Emission Color']); m.b.inputs['Emission Strength'].default_value=strength; m.b.inputs['Roughness'].default_value=.25; return m
def bundle(name,center,rad,mat,strands=5,turns=1.2,seed=1,spread=.62,thin=.62,seg=14,flare=0.0):
    """가운데 선을 감아 도는 가닥 묶음(뿌리·밧줄·힘줄). flare: 끝에서 가닥이 벌어지는 정도"""
    rnd=random.Random(seed); C=[Vector(c) for c in center]; n=len(C); T=[(C[min(i+1,n-1)]-C[max(i-1,0)]).normalized() for i in range(n)]
    up=Vector((0,1,0)) if abs(T[0].y)<.9 else Vector((1,0,0)); N=(up-T[0]*up.dot(T[0])).normalized(); fr=[]
    for i in range(n):
        if i: N=(N-T[i]*N.dot(T[i])).normalized()
        fr.append((N.copy(),T[i].cross(N)))
    out=[]
    for k in range(strands):
        ph=2*math.pi*k/strands+rnd.uniform(-.25,.25); w=rnd.uniform(.8,1.2); tw=turns*rnd.uniform(.85,1.15); pts=[]; rr=[]
        end=int(n*(1-rnd.uniform(0,.14))) if k else n
        for i in range(end):
            u=i/(n-1); a=ph+tw*2*math.pi*u; off=rad[i]*spread*(1+flare*max(0,u-.72)*3.5)*(1+.18*math.sin(u*7+k)); nn,b=fr[i]
            pts.append(C[i]+(nn*math.cos(a)+b*math.sin(a))*off); rr.append(max(.008,rad[i]*thin*w*(1+.12*math.sin(u*23+k*2)))*(1 if i<end-10 else (end-1-i)/10*.9+.1))
        o=tube(name+str(k),pts,rr,mat,seg,shape=lambda u,a,k=k: 1+.10*math.sin(a*3+u*18+k)+.05*math.sin(a*7-u*25)); displace(o,.028*max(rad)/.36,5.5,seed+k); subsurf(o); out.append(o)
    return out
