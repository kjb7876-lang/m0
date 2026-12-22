# stage4: attributes, decimate, UV atlas, join, procedural paint bake (EMIT) -> s4.blend + color.png
import bpy,math,numpy as np,sys,time,bmesh
R=int(sys.argv[sys.argv.index('--')+1]) if '--' in sys.argv else 1024;SPP=int(sys.argv[sys.argv.index('--')+2]) if '--' in sys.argv else 6
bpy.ops.wm.open_mainfile(filepath='/tmp/w/s3.blend');sc=bpy.context.scene;T0=time.time()
def act(o): bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
def co(o): a=np.empty(len(o.data.vertices)*3,np.float32);o.data.vertices.foreach_get('co',a);return a.reshape(-1,3)
O=bpy.data.objects
drawn={'hood':co(O['hood_drawn']).copy(),'lining':co(O['lining_drawn'] if 'lining_drawn' in O else O['hood_drawn'].copy()).copy()}
for n in('hood_drawn','lining_drawn','anat'):
    if n in O: bpy.data.objects.remove(O[n])
parts=[o for o in O if o.type=='MESH' and 'mat' in o and o['mat']!='x']
for o in list(O):
    if o not in parts: bpy.data.objects.remove(o)
# head: only what the hood can show
h=O['head'];bm=bmesh.new();bm.from_mesh(h.data);bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.y>.035 or v.co.z>1.715 or v.co.z<1.40],context='VERTS');bm.to_mesh(h.data);bm.free()
RATIO=dict(skirt1=.42,skirt2=.42,mid1=.42,cape2=.42,cape1=.46,cowl=.8,head=.62,sleeveL=.8,sleeveR=.8,trousers=.62,shinwrapL=.72,shinwrapR=.72,gloveL=.75,gloveR=.75,tunic=.45,armwrapL=.8,armwrapR=.8)
MATS=['hemp','linen','wrap','leather','boot','sole','metal','lacquer','skin','lining'];order=sorted(parts,key=lambda o:o.name)
for pid,o in enumerate(order):
    me=o.data;n=len(me.vertices);u=np.ones(n,np.float32)*.3;sid=np.zeros(n,np.float32)
    if 'nu' in o: nu,nv=o['nu'],o['nv'];u=np.repeat(np.linspace(0,1,nv),nu).astype(np.float32);sid=np.tile(np.arange(nu)/nu,nv).astype(np.float32)
    if o.name in('hood','lining'): nu=72;nv=n//nu;s_=np.tile(np.arange(nu)/(nu-1),nv);u=np.repeat(np.linspace(0,1,nv),nu);u=(1-np.minimum(s_,1-s_)*6).clip(0,1).astype(np.float32)
    if o.name=='cowl': u=np.repeat(np.linspace(0,1,n//140),140).astype(np.float32)*.8
    ca=me.color_attributes.new('info','FLOAT_COLOR','POINT');ca.data.foreach_set('color',np.stack([u,sid,np.full(n,pid/64,np.float32),np.full(n,(MATS.index(o['mat'])+dict(skirt1=.2,mid1=.11,cape2=.09,tunic=.2,trousers=.12,sash=.16).get(o.name,0))/16,np.float32)],1).astype(np.float32).ravel())
    pa=me.attributes.new('pid','FLOAT','POINT');pa.data.foreach_set('value',np.full(n,pid,np.float32))
    da=me.attributes.new('drawn','FLOAT_VECTOR','POINT');c=co(o);d=drawn[o.name] if o.name in drawn else c;da.data.foreach_set('vector',d.astype(np.float32).ravel())
    act(o)
    if o.name in RATIO:
        m=o.modifiers.new('d','DECIMATE');m.ratio=RATIO[o.name];bpy.ops.object.modifier_apply(modifier='d')
    if 'UVMap' in me.uv_layers and o.name not in('hood_drawn',): pass
    else:
        if not me.uv_layers: me.uv_layers.new(name='UVMap')
        bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(66),island_margin=.002);bpy.ops.object.mode_set(mode='OBJECT')
names=[o.name for o in order];wm={o.name:o['mat'] for o in order}
for o in order: o.select_set(True)
bpy.context.view_layer.objects.active=order[0];bpy.ops.object.join();B=order[0];B.name='Hwando_Body';me=B.data
B['parts']=','.join(names)
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.average_islands_scale();
bpy.ops.uv.pack_islands(rotate=True,margin=.0022,shape_method='AABB');bpy.ops.object.mode_set(mode='OBJECT')
# hidden parts get no more texels than visible ones; fine as is
print('TRIS',sum(len(p.vertices)-2 for p in me.polygons),'V',len(me.vertices),'t',round(time.time()-T0,1))
me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
# ---------- material: painted cloth
mt=bpy.data.materials.new('bake');mt.use_nodes=True;nt=mt.node_tree;nt.nodes.clear();N=nt.nodes.new;LK=nt.links.new
def nd(t,**k):
    n=N(t)
    for a,b in k.items(): setattr(n,a,b)
    return n
def mth(op,a,b=None,c=None,cl=False):
    n=nd('ShaderNodeMath',operation=op,use_clamp=cl)
    for i,x in enumerate((a,b,c)):
        if x is None: continue
        if isinstance(x,(int,float)): n.inputs[i].default_value=x
        else: LK(x,n.inputs[i])
    return n.outputs[0]
def rng_(x,a,b,c=0.,d=1.):
    n=nd('ShaderNodeMapRange',interpolation_type='SMOOTHSTEP');LK(x,n.inputs[0])
    for i,v in enumerate((a,b,c,d)): n.inputs[i+1].default_value=v
    return n.outputs[0]
def mix(f,a,b,mode='MIX'):
    n=nd('ShaderNodeMix',data_type='RGBA',blend_type=mode);
    for i,x in((0,f),(6,a),(7,b)):
        if isinstance(x,(int,float)): n.inputs[i].default_value=x
        elif isinstance(x,tuple): n.inputs[i].default_value=x
        else: LK(x,n.inputs[i])
    return n.outputs[2]
def hx(h): 
    c=[int(h[i:i+2],16)/255 for i in(0,2,4)];return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c)+(1.,)
info=nd('ShaderNodeVertexColor',layer_name='info');sp=nd('ShaderNodeSeparateColor');LK(info.outputs[0],sp.inputs[0]);U,SID,PID=sp.outputs;MID=mth('MULTIPLY',info.outputs[1],16)
geo=nd('ShaderNodeNewGeometry');P=geo.outputs['Position'];zz=nd('ShaderNodeSeparateXYZ');LK(P,zz.inputs[0]);Z=zz.outputs[2]
def noise(scale,det=4,vec=None,rough=.55):
    n=nd('ShaderNodeTexNoise');n.inputs['Scale'].default_value=scale;n.inputs['Detail'].default_value=det;n.inputs['Roughness'].default_value=rough;LK(vec or P,n.inputs['Vector']);return n.outputs[0]
def mapv(v,s,off=None):
    n=nd('ShaderNodeVectorMath',operation='MULTIPLY');LK(v,n.inputs[0]);n.inputs[1].default_value=s;return n.outputs[0]
# long brush streaks that run down the cloth
streak=noise(52,3,mapv(P,(1,1,.045)));streak2=noise(150,3,mapv(P,(1,1,.08)));blot=noise(9,4);fine=noise(420,2);cross=noise(300,2,mapv(P,(.15,.15,1)))
ao=nd('ShaderNodeAmbientOcclusion',samples=16,only_local=False);ao.inputs['Distance'].default_value=.12;aow=rng_(ao.outputs['AO'],.18,.92)
ao2=nd('ShaderNodeAmbientOcclusion',samples=12);ao2.inputs['Distance'].default_value=.018;aos=rng_(ao2.outputs['AO'],.25,.95)
strip=noise(1.,0,mapv(info.outputs[0],(0,26,900)));edge=rng_(U,.80,1.,0,1);edge2=mth('MULTIPLY',edge,rng_(streak2,.42,.62))
def cloth(light,mid,dark,ink):
    c=mix(rng_(streak,.28,.74),mid,light);c=mix(mth('MULTIPLY',rng_(streak2,.48,.66),.55),c,dark);c=mix(mth('MULTIPLY',rng_(blot,.55,.78),.22),c,dark);c=mix(mth('MULTIPLY',rng_(strip,.45,.70),.40),c,dark)
    c=mix(mth('MULTIPLY',mth('SUBTRACT',1,aow),.86),c,ink);c=mix(mth('MULTIPLY',mth('SUBTRACT',1,aos),.62),c,ink)
    c=mix(mth('MULTIPLY',edge2,.75),c,(.80,.74,.62,1));w=mth('ADD',mth('MULTIPLY',fine,.5),mth('MULTIPLY',cross,.5));c=mix(.30,c,mix(rng_(w,.38,.62),hx('8f8470'),hx('fff8ea')),'SOFT_LIGHT')
    return c
hemp=cloth(hx('e6dcc6'),hx('cdbf a4'.replace(' ','')),hx('9c8a6e'),hx('2f271f'));lin=cloth(hx('dcd2bd'),hx('c0b297'),hx('8c7b61'),hx('2a231c'));wrap=cloth(hx('dccfb4'),hx('b9a884'),hx('87734f'),hx('2a2118'))
grime=mth('MULTIPLY',rng_(Z,.62,.12),mth('ADD',.25,mth('MULTIPLY',blot,.55)))
def lea(a,b,ink):
    c=mix(rng_(noise(34,5),.36,.66),b,a);c=mix(mth('MULTIPLY',mth('SUBTRACT',1,aow),.8),c,ink);c=mix(mth('MULTIPLY',mth('SUBTRACT',1,aos),.6),c,ink);sc_=rng_(noise(220,4,mapv(P,(1,.3,.5))),.60,.72);return mix(mth('MULTIPLY',sc_,.35),c,hx('b98a5c'))
leather=lea(hx('7d5334'),hx('4c2f1d'),hx('150d09'));boot=lea(hx('86603f'),hx('54361f'),hx('170f0a'));sole=mix(blot,hx('2a1d14'),hx('3d2b1d'));metal=mix(rng_(noise(60),.4,.7),hx('8f8a80'),hx('4b463f'));lac=mix(mth('MULTIPLY',rng_(noise(40,4,mapv(P,(1,.2,.3))),.5,.7),.5),hx('1c1716'),hx('4a3a2e'))
skin=mix(mth('MULTIPLY',mth('SUBTRACT',1,aow),.9),mix(rng_(blot,.4,.7),hx('a98468'),hx('94705a')),hx('241712'));lining=mix(rng_(streak,.35,.7),hx('241d18'),hx('3c3128'))
cols=[hemp,lin,wrap,leather,boot,sole,metal,lac,skin,lining];c=cols[0]
for i,x in enumerate(cols[1:],1): c=mix(mth('COMPARE',MID,float(i),.3),c,x)
deep=mth('MULTIPLY',mth('FRACT',mth('ADD',MID,.001)),2.6);isC=mth('LESS_THAN',MID,2.5);c=mix(mth('MULTIPLY',deep,isC),c,hx('6e5d47'));c=mix(mth('MULTIPLY',mth('MULTIPLY',grime,isC),.75),c,hx('6b553c'))
# soft top light painted in, so the hood and shoulders read first
nz=nd('ShaderNodeSeparateXYZ');LK(geo.outputs['Normal'],nz.inputs[0]);c=mix(mth('MULTIPLY',rng_(nz.outputs[2],.1,1.),.16),c,(1,.96,.88,1),'SCREEN')
em=nd('ShaderNodeEmission');LK(c,em.inputs[0]);out=nd('ShaderNodeOutputMaterial');LK(em.outputs[0],out.inputs[0])
im=bpy.data.images.new('col',R,R);tn=nd('ShaderNodeTexImage');tn.image=im;nt.nodes.active=tn;tn.select=True
me.materials.clear();me.materials.append(mt);me.polygons.foreach_set('material_index',[0]*len(me.polygons))
sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=SPP;sc.cycles.use_denoising=False;sc.render.bake.margin=6;act(B)
bpy.ops.object.bake(type='EMIT');im.filepath_raw='/tmp/w/color.png';im.file_format='PNG';im.save();print('BAKE',round(time.time()-T0,1))
nt.nodes.clear();a=N('ShaderNodeTexImage');a.image=im;b=N('ShaderNodeBsdfPrincipled');b.inputs['Roughness'].default_value=.9;o_=N('ShaderNodeOutputMaterial');LK(a.outputs[0],b.inputs['Base Color']);LK(b.outputs[0],o_.inputs[0]);mt.name='Hwando_Cloth'
im.pack();bpy.ops.wm.save_as_mainfile(filepath='/tmp/w/s4.blend')
