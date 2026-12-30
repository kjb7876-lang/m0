# R1620 조형물 공방: 블렌더로 2:1 바닥 각도에 맞춘 한 물건 한 장. 게임 1칸 = 1.0 (x_g = X, y_g = -Y), 그림 k px = 게임 1px(zoom 1).
import bpy, math, os, json, sys, time
from mathutils import Vector, Matrix
SPX=34*math.sqrt(2)            # 화면 px / 칸(카메라 면)
EL=math.radians(30); CAMDIR=Vector((math.cos(EL)/math.sqrt(2),-math.cos(EL)/math.sqrt(2),math.sin(EL)))
RIGHT=Vector((1,1,0)).normalized(); UP=CAMDIR.cross(RIGHT)
PASS={'z':'use_pass_z','n':'use_pass_normal','p':'use_pass_position','col':'use_pass_diffuse_color'}
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene;s.render.engine='CYCLES';c=s.cycles;c.device='CPU';c.samples=48;c.use_denoising=True
    try:c.denoiser='OPENIMAGEDENOISE'
    except Exception:pass
    c.max_bounces=6;c.diffuse_bounces=3;c.glossy_bounces=3;c.transparent_max_bounces=12;c.caustics_reflective=False;c.caustics_refractive=False
    c.sample_clamp_indirect=3
    s.render.film_transparent=True;s.render.threads_mode='AUTO';s.view_settings.view_transform='Standard';s.view_settings.look='None'
    vl=s.view_layers[0]
    for k in PASS.values(): setattr(vl,k,True)
    vl.use_pass_object_index=True
    return s
def light(key=3.2,fill=.55,sky=.75,warm=(1,.93,.84),cool=(.72,.80,.95)):
    s=bpy.context.scene;w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background'];bg.inputs[0].default_value=(*cool,1);bg.inputs[1].default_value=sky
    def sun(d,e,col,ang):
        l=bpy.data.lights.new('sun','SUN');l.energy=e;l.color=col;l.angle=math.radians(ang);o=bpy.data.objects.new('sun',l);s.collection.objects.link(o)
        o.rotation_euler=Vector(d).normalized().to_track_quat('Z','Y').to_euler();return o
    # 빛 방향(물건 → 빛): 화면 왼쪽 위 = -x_g(=-X)·+y_g(=-Y) 쪽 위
    sun((-.35,-.75,1.15),key,warm,9);sun((.9,.1,.55),fill,cool,30)
def mat(name,color=(.5,.5,.5),rough=.6,metal=0,tex=None,scale=1.0,bump=.0,noise=0,nscale=6,emit=None,alpha=None,edge=0.0,grime=.0,seed=0):
    """단색 또는 그림 재질 + 얼룩(noise)·때(grime: AO)·모서리 닳음(edge)."""
    m=bpy.data.materials.new(name);m.use_nodes=True;nt=m.node_tree;N=nt.nodes;L=nt.links;b=N['Principled BSDF']
    b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    tc=N.new('ShaderNodeTexCoord');src=None
    if tex:
        im=N.new('ShaderNodeTexImage');im.image=bpy.data.images.load(tex['diff'],check_existing=True);im.projection='BOX';im.projection_blend=.25
        mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1/scale,1/scale,1/scale);mp.inputs['Rotation'].default_value=tex.get('rot',(0,0,0));L.new(tc.outputs['Object'],mp.inputs[0]);L.new(mp.outputs[0],im.inputs[0]);src=im.outputs[0]
        if color!=(.5,.5,.5):
            mx=N.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs[0].default_value=1;L.new(src,mx.inputs[6]);mx.inputs[7].default_value=(*color,1);src=mx.outputs[2]
        if tex.get('nor') and bump:
            ni=N.new('ShaderNodeTexImage');ni.image=bpy.data.images.load(tex['nor'],check_existing=True);ni.image.colorspace_settings.name='Non-Color';ni.projection='BOX';ni.projection_blend=.25;L.new(mp.outputs[0],ni.inputs[0]);bw=N.new('ShaderNodeRGBToBW');L.new(ni.outputs[0],bw.inputs[0]);bp=N.new('ShaderNodeBump');bp.inputs['Strength'].default_value=bump;bp.inputs['Distance'].default_value=.02;L.new(bw.outputs[0],bp.inputs['Height']);L.new(bp.outputs[0],b.inputs['Normal'])
    else:
        rgb=N.new('ShaderNodeRGB');rgb.outputs[0].default_value=(*color,1);src=rgb.outputs[0]
    def mul(src,fac_out,col,amt):
        mx=N.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MIX';mth=N.new('ShaderNodeMath');mth.operation='MULTIPLY';mth.inputs[1].default_value=amt;L.new(fac_out,mth.inputs[0]);L.new(mth.outputs[0],mx.inputs[0]);L.new(src,mx.inputs[6])
        if isinstance(col,tuple): mx.inputs[7].default_value=(*col,1)
        else: L.new(col,mx.inputs[7])
        return mx.outputs[2]
    def dark(src,k):
        mx=N.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs[0].default_value=1;L.new(src,mx.inputs[6]);mx.inputs[7].default_value=(k,k*.94,k*.88,1);return mx.outputs[2]
    if noise:
        nz=N.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=nscale;nz.inputs['Detail'].default_value=6;nz.inputs['Roughness'].default_value=.62;mp2=N.new('ShaderNodeMapping');mp2.inputs['Location'].default_value=(seed,seed*1.7,seed*.3);L.new(tc.outputs['Object'],mp2.inputs[0]);L.new(mp2.outputs[0],nz.inputs['Vector'])
        rp=N.new('ShaderNodeValToRGB');rp.color_ramp.elements[0].position=.42;rp.color_ramp.elements[1].position=.68;L.new(nz.outputs[0],rp.inputs[0]);src=mul(src,rp.outputs[0],dark(src,.55),noise)
    if grime:
        ao=N.new('ShaderNodeAmbientOcclusion');ao.samples=4;ao.inputs['Distance'].default_value=.22;inv=N.new('ShaderNodeMath');inv.operation='SUBTRACT';inv.inputs[0].default_value=1;L.new(ao.outputs['AO'],inv.inputs[1]);src=mul(src,inv.outputs[0],dark(src,.28),grime)
    if edge:
        bv=N.new('ShaderNodeBevel');bv.inputs['Radius'].default_value=.02;bv.samples=3;gm=N.new('ShaderNodeNewGeometry');dt=N.new('ShaderNodeVectorMath');dt.operation='DOT_PRODUCT';L.new(bv.outputs[0],dt.inputs[0]);L.new(gm.outputs['Normal'],dt.inputs[1]);inv=N.new('ShaderNodeMath');inv.operation='SUBTRACT';inv.inputs[0].default_value=1;L.new(dt.outputs['Value'],inv.inputs[1]);ml=N.new('ShaderNodeMath');ml.operation='MULTIPLY';ml.inputs[1].default_value=6;ml.use_clamp=True;L.new(inv.outputs[0],ml.inputs[0])
        br=N.new('ShaderNodeMix');br.data_type='RGBA';br.blend_type='SCREEN';br.inputs[0].default_value=.55;L.new(src,br.inputs[6]);br.inputs[7].default_value=(.55,.50,.44,1);src=mul(src,ml.outputs[0],br.outputs[2],edge)
    L.new(src,b.inputs['Base Color'])
    if emit: b.inputs['Emission Color'].default_value=(*emit[:3],1);b.inputs['Emission Strength'].default_value=emit[3]
    if alpha is not None: b.inputs['Alpha'].default_value=alpha
    return m
from look3d import mat,light,axes   # R3615 새 겉면·빛
def bounds(objs):
    dg=bpy.context.evaluated_depsgraph_get();lo=[1e9]*3;hi=[-1e9]*3;u=[1e9,-1e9];v=[1e9,-1e9];pts=[]
    for o in objs:
        if o.type not in('MESH','CURVE','FONT','SURFACE'):continue
        e=o.evaluated_get(dg)
        try:me=e.to_mesh()
        except Exception:continue
        M=e.matrix_world
        for q in me.vertices:
            w=M@q.co
            for i in range(3):lo[i]=min(lo[i],w[i]);hi[i]=max(hi[i],w[i])
            a=w.dot(RIGHT);b=w.dot(UP);u[0]=min(u[0],a);u[1]=max(u[1],a);v[0]=min(v[0],b);v[1]=max(v[1],b)
        e.to_mesh_clear()
    return lo,hi,u,v
def objs(): return [o for o in bpy.context.scene.objects if o.type in('MESH','CURVE','FONT','SURFACE') and not o.hide_render]
def fetch(aid):
    sys.path.insert(0,'/tmp/ws/bl');import phget;return phget.model(aid)
def load(aid,scale=1.0,rot=0,at=(0,0,0),pick=None,ground=True,center=True,tint=None):
    """Poly Haven glTF 를 불러 한 덩어리(empty)로 묶는다. pick = 이름 거르기(정규식)."""
    import re
    r=fetch(aid);before=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=r['gltf']);new=[o for o in bpy.data.objects if o not in before]
    ms=[o for o in new if o.type=='MESH' and (not pick or re.search(pick,o.name))]
    for o in new:
        if o.type=='MESH' and o not in ms: bpy.data.objects.remove(o,do_unlink=True)
    bpy.context.view_layer.update()
    lo,hi,_,_=bounds(ms);root=bpy.data.objects.new(aid,None);bpy.context.scene.collection.objects.link(root)
    for o in ms:
        M=o.matrix_world.copy();o.parent=None;o.matrix_world=M
    c=Vector(((lo[0]+hi[0])/2 if center else 0,(lo[1]+hi[1])/2 if center else 0,lo[2] if ground else 0))
    T=Matrix.Translation(Vector(at))@Matrix.Rotation(math.radians(rot),4,'Z')@Matrix.Scale(scale,4)@Matrix.Translation(-c)
    for o in ms:o.matrix_world=T@o.matrix_world
    if tint:
        for o in ms:
            for s in o.material_slots:
                if s.material:tintmat(s.material,tint)
    bpy.context.view_layer.update();return ms
def tintmat(m,t):
    if m.get('tinted'):return
    m['tinted']=True;nt=m.node_tree;b=next((n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'),None)
    if not b:return
    inp=b.inputs['Base Color'];hs=nt.nodes.new('ShaderNodeHueSaturation');hs.inputs['Saturation'].default_value=t.get('sat',1);hs.inputs['Value'].default_value=t.get('val',1);hs.inputs['Hue'].default_value=.5+t.get('hue',0)
    if inp.links: nt.links.new(inp.links[0].from_socket,hs.inputs['Color'])
    else: hs.inputs['Color'].default_value=inp.default_value
    out=hs.outputs[0]
    if t.get('mul'):
        mx=nt.nodes.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs[0].default_value=1;nt.links.new(out,mx.inputs[6]);mx.inputs[7].default_value=(*t['mul'],1);out=mx.outputs[2]
    nt.links.new(out,inp)
    if t.get('rough') is not None:
        for l in list(b.inputs['Roughness'].links):nt.links.remove(l)
        b.inputs['Roughness'].default_value=t['rough']
def shoot(name,k=3.0,ss=2,samples=None,out='/tmp/ws/bl/out',margin=6,note=None):
    s=bpy.context.scene;O=objs();lo,hi,u,v=bounds(O);px=SPX*k*ss;m=margin*ss
    W=int(math.ceil((u[1]-u[0])*px))+2*m;H=int(math.ceil((v[1]-v[0])*px))+2*m
    if W%2:W+=1
    if H%2:H+=1
    cu=(u[0]+u[1])/2;cv=(v[0]+v[1])/2;cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.ortho_scale=max(W,H)/px;co=bpy.data.objects.new('c',cam);s.collection.objects.link(co)
    co.location=RIGHT*cu+UP*cv+CAMDIR*60;co.rotation_euler=CAMDIR.to_track_quat('Z','Y').to_euler();cam.clip_end=200;s.camera=co
    s.render.resolution_x=W;s.render.resolution_y=H;s.render.resolution_percentage=100
    if samples:s.cycles.samples=samples
    for i,o in enumerate(O):o.pass_index=i+1
    axes(O)
    st=s.render.image_settings
    try:st.media_type='MULTI_LAYER_IMAGE'
    except Exception:pass
    st.file_format='OPEN_EXR_MULTILAYER';st.color_depth='16';p=f'{out}/{name}.exr';s.render.filepath=p;t=time.time();bpy.ops.render.render(write_still=True)
    meta={'name':name,'k':k,'ss':ss,'W':W,'H':H,'ox':W/2-cu*px,'oy':H/2+cv*px,'lo':lo,'hi':hi,'px':px,'sec':round(time.time()-t,1),'note':note or {}}
    json.dump(meta,open(f'{out}/{name}.json','w'));print('SHOT',name,W,H,meta['sec'],'s',flush=True);return meta
