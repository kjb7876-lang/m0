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
    me=o.data;n=len(me.vertices);u=np.ones(n,np.float32)*.76;sid=np.zeros(n,np.float32)
    if 'nu' in o: nu,nv=o['nu'],o['nv'];u=np.repeat(np.linspace(0,1,nv),nu).astype(np.float32);sid=np.tile(np.arange(nu)/nu,nv).astype(np.float32)
    if o.name in('hood','lining'): nu=72;nv=n//nu;s_=np.tile(np.arange(nu)/(nu-1),nv);u=np.repeat(np.linspace(0,1,nv),nu);u=(.76+.24*(1-np.minimum(s_,1-s_)*9).clip(0,1)*(u<.677)).astype(np.float32)
    if o.name=='cowl': u=np.repeat(np.linspace(0,1,n//140),140).astype(np.float32)*.8
    ca=me.color_attributes.new('info','FLOAT_COLOR','POINT');ca.data.foreach_set('color',np.stack([u,sid,np.full(n,pid/64,np.float32),np.full(n,(MATS.index(o['mat'])+dict(skirt1=.16,mid1=.12,cape2=.05,tunic=.30,trousers=.27,sash=.30,cowl=.03).get(o.name,0))/16,np.float32)],1).astype(np.float32).ravel())
    pa=me.attributes.new('pid','FLOAT','POINT');pa.data.foreach_set('value',np.full(n,pid,np.float32))
    da=me.attributes.new('drawn','FLOAT_VECTOR','POINT');c=co(o);d=drawn[o.name] if o.name in drawn else c;da.data.foreach_set('vector',d.astype(np.float32).ravel())
    if o.name in('skirt1','skirt2','cape2','cape1','mid1'):   # worn-through holes near the hems
        rh=np.random.default_rng(pid+7);nu,nv=o['nu'],o['nv'];kill=np.zeros(n,bool);jj,ii=np.divmod(np.arange(n),nu)
        for _ in range({'skirt1':9,'skirt2':6}.get(o.name,4)):
            ci=rh.uniform(6,nu-6);cj=rh.uniform(.55,.86)*nv;kill|=((ii-ci)/rh.uniform(1.1,3.2))**2+((jj-cj)/rh.uniform(.8,1.9))**2<1
        bm=bmesh.new();bm.from_mesh(me);bm.verts.ensure_lookup_table();bmesh.ops.delete(bm,geom=[bm.verts[i] for i in np.where(kill)[0]],context='VERTS');bm.to_mesh(me);bm.free()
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
def fmix(f,a,b):
    n=nd('ShaderNodeMix',data_type='FLOAT');LK(f,n.inputs[0]);LK(a,n.inputs[2]);LK(b,n.inputs[3]);return n.outputs[0]
_w=nd('ShaderNodeTexNoise');_w.inputs['Scale'].default_value=5.5;_w.inputs['Detail'].default_value=3;LK(P,_w.inputs['Vector'])
_v=nd('ShaderNodeVectorMath',operation='MULTIPLY_ADD');LK(_w.outputs['Color'],_v.inputs[0]);_v.inputs[1].default_value=(.085,.085,.30);LK(P,_v.inputs[2]);WP=_v.outputs[0]
pa_=rng_(noise(6,3),.40,.60);pb_=rng_(noise(9,3,mapv(P,(1.3,.8,1))),.42,.58)
streak=fmix(pa_,noise(17,4,mapv(WP,(1,1,.10))),noise(52,3,mapv(WP,(1,1,.05))));streak2=fmix(pb_,noise(120,3,mapv(WP,(1,1,.03))),noise(30,5,mapv(WP,(1,1,.22))))
crease=rng_(mth('ABSOLUTE',mth('SUBTRACT',noise(11,3,mapv(WP,(.55,.55,1.9))),.5)),.022,.0);worn=rng_(noise(13,5,mapv(P,(1,1,.8))),.60,.70)
blot=noise(9,4);fine=noise(420,2);cross=noise(300,2,mapv(P,(.15,.15,1)))
ao=nd('ShaderNodeAmbientOcclusion',samples=16,only_local=False);ao.inputs['Distance'].default_value=.16;aow=rng_(ao.outputs['AO'],.26,.97)
ao2=nd('ShaderNodeAmbientOcclusion',samples=12);ao2.inputs['Distance'].default_value=.030;aos=rng_(ao2.outputs['AO'],.34,.98)
hoodF=mth('COMPARE',PID,names.index('hood')/64,.004)
_m=nd('ShaderNodeMix',data_type='FLOAT');LK(hoodF,_m.inputs[0]);LK(streak,_m.inputs[2]);LK(mth('ADD',.57,mth('MULTIPLY',mth('SUBTRACT',noise(26,3,mapv(WP,(1,1,.35))),.5),.45)),_m.inputs[3]);streak=_m.outputs[0]
_m=nd('ShaderNodeMix',data_type='FLOAT');LK(hoodF,_m.inputs[0]);LK(streak2,_m.inputs[2]);LK(mth('ADD',.47,mth('MULTIPLY',mth('SUBTRACT',noise(80,3,mapv(WP,(1,1,.12))),.5),.35)),_m.inputs[3]);streak2=_m.outputs[0]
strip=noise(1.,0,mapv(info.outputs[0],(0,26,900)));edge=rng_(U,.80,1.,0,1);edge2=mth('MULTIPLY',edge,rng_(streak2,.42,.62))
def cloth(light,mid,dark,ink,e=1.):
    c=mix(rng_(streak,.34,.66),mid,light);c=mix(mth('MULTIPLY',rng_(streak2,.50,.66),.60),c,dark);c=mix(mth('MULTIPLY',rng_(blot,.55,.78),.16),c,dark);c=mix(mth('MULTIPLY',rng_(strip,.42,.60),.40),c,dark)
    c=mix(mth('MULTIPLY',mth('SUBTRACT',1,aow),.94),c,ink);c=mix(mth('MULTIPLY',mth('SUBTRACT',1,aos),.78),c,ink)
    c=mix(mth('MULTIPLY',crease,.42),c,dark);c=mix(mth('MULTIPLY',worn,.30*e),c,light)
    c=mix(mth('MULTIPLY',edge2,.75*e),c,(.80,.74,.62,1) if e==1. else mid);w=mth('ADD',mth('MULTIPLY',fine,.5),mth('MULTIPLY',cross,.5));c=mix(.30,c,mix(rng_(w,.38,.62),hx('8f8470'),hx('fff8ea')),'SOFT_LIGHT')
    return c
hemp=cloth(hx('f0ebe0'),hx('d2cabb'),hx('7d7263'),hx('1c1714'));lin=cloth(hx('453f39'),hx('322d29'),hx('1f1b19'),hx('120f0d'),.6);wrap=cloth(hx('564e45'),hx('3c362f'),hx('27221e'),hx('14110e'),.6)
grime=mth('MULTIPLY',rng_(Z,.62,.12),mth('ADD',.25,mth('MULTIPLY',blot,.55)))
def lea(a,b,ink):
    c=mix(rng_(noise(34,5),.36,.66),b,a);c=mix(mth('MULTIPLY',mth('SUBTRACT',1,aow),.8),c,ink);c=mix(mth('MULTIPLY',mth('SUBTRACT',1,aos),.6),c,ink);sc_=rng_(noise(220,4,mapv(P,(1,.3,.5))),.60,.72);return mix(mth('MULTIPLY',sc_,.35),c,hx('b98a5c'))
leather=lea(hx('4a3024'),hx('2a1b14'),hx('0c0807'));boot=lea(hx('40302a'),hx('261c18'),hx('0c0807'));sole=mix(blot,hx('2a1d14'),hx('3d2b1d'));metal=mix(rng_(noise(60),.4,.7),hx('8f8a80'),hx('4b463f'));lac=mix(mth('MULTIPLY',rng_(noise(40,4,mapv(P,(1,.2,.3))),.5,.7),.5),hx('1c1716'),hx('4a3a2e'))
skin=mix(mth('MULTIPLY',mth('SUBTRACT',1,aow),.9),mix(rng_(blot,.4,.7),hx('a98468'),hx('94705a')),hx('241712'));skin=mix(mth('MULTIPLY',mth('MAXIMUM',rng_(mth('ADD',Z,mth('MULTIPLY',mth('SUBTRACT',streak,.5),.05)),1.628,1.652),rng_(mth('ABSOLUTE',zz.outputs[0]),.060,.072)),.93),skin,hx('17110f'));shd=mth('MAXIMUM',rng_(mth('ABSOLUTE',zz.outputs[0]),.034,.066),rng_(Z,1.590,1.635));skin=mix(mth('MULTIPLY',shd,.62),skin,hx('1d1411'));lining=mix(rng_(streak,.35,.7),hx('0f0c0a'),hx('1c1613'))
cols=[hemp,lin,wrap,leather,boot,sole,metal,lac,skin,lining];c=cols[0]
for i,x in enumerate(cols[1:],1): c=mix(mth('COMPARE',MID,float(i),.3),c,x)
deep=mth('MULTIPLY',mth('FRACT',mth('ADD',MID,.001)),2.6);isC=mth('LESS_THAN',MID,.95);c=mix(mth('MULTIPLY',mth('MULTIPLY',deep,isC),1.25,cl=True),c,hx('54473a'))
top=mth('MULTIPLY',rng_(U,.80,.30),isC);c=mix(mth('MULTIPLY',top,.94),c,hx('2b231e'))   # every tier sinks into shadow under the one above
hem=mth('MULTIPLY',mth('MULTIPLY',rng_(U,.55,.98),isC),mth('SUBTRACT',1,mth('MULTIPLY',deep,1.4,cl=True)));c=mix(mth('MULTIPLY',mth('MULTIPLY',hem,rng_(streak2,.62,.42)),.34),c,hx('fff6e4'));c=mix(mth('MULTIPLY',mth('MULTIPLY',grime,isC),.75),c,hx('6b553c'))
# ink-dipped hems: wash climbs unevenly from the hem, plus a few big blots on the hood
wash=noise(7,4,mapv(P,(1,1,.55)));isH=mth('LESS_THAN',MID,.95);ihem=mth('MULTIPLY',rng_(mth('ADD',U,mth('ADD',mth('MULTIPLY',mth('SUBTRACT',wash,.5),.75),mth('MULTIPLY',mth('SUBTRACT',streak,.5),.45))),.53,.86),mth('MULTIPLY',isH,rng_(Z,1.36,1.0,.12,1.)))
ihem=mth('MULTIPLY',ihem,mth('SUBTRACT',1,hoodF));c=mix(mth('MULTIPLY',ihem,.93),c,mix(rng_(streak2,.4,.65),hx('110f0e'),hx('221e1c')))
# hood: one soaked side, ink creeping up from the back hem and running down in feathered trails (no round spots)
side=mth('ADD',mth('MULTIPLY',zz.outputs[0],2.6),mth('MULTIPLY',zz.outputs[1],1.9));low=rng_(Z,1.70,1.45);fe=noise(20,6,mapv(WP,(1,1,.28)),.68);fe2=noise(64,4,mapv(WP,(1,1,.10)),.6)
hk=mth('ADD',mth('ADD',side,mth('MULTIPLY',low,.42)),mth('ADD',mth('MULTIPLY',mth('SUBTRACT',fe,.5),1.25),mth('MULTIPLY',mth('SUBTRACT',fe2,.5),.45)));creep=rng_(mth('ADD',Z,mth('ADD',mth('MULTIPLY',mth('SUBTRACT',fe,.5),.20),mth('MULTIPLY',mth('SUBTRACT',fe2,.5),.08))),1.68,1.56)   # ink climbs from the hem only; the crown stays clean
c=mix(mth('MULTIPLY',mth('MULTIPLY',mth('MULTIPLY',rng_(hk,.12,.44),creep),hoodF),.92),c,hx('1a1615'))
wick=rng_(noise(30,2,mapv(WP,(1,1,.05))),.53,.70);wick2=rng_(noise(74,2,mapv(WP,(1,1,.035))),.55,.68)   # each panel soaks to its own height, thin trails climb the weave
soak=mth('ADD',mth('ADD',mth('MULTIPLY',mth('SUBTRACT',wash,.5),.62),mth('MULTIPLY',mth('SUBTRACT',strip,.5),.70)),mth('ADD',mth('MULTIPLY',wick,-.17),mth('MULTIPLY',wick2,-.10)))
vg=mth('MULTIPLY',rng_(mth('ADD',Z,soak),.92,.50),mth('MULTIPLY',isH,mth('SUBTRACT',1,hoodF)));c=mix(mth('MULTIPLY',vg,.95),c,mix(rng_(streak2,.42,.66),hx('100e0d'),hx('2a2523')))
fv=rng_(noise(7,1,mapv(WP,(1,1,.28))),.40,.66)   # broad soft drape shading, no thin vein lines
c=mix(mth('MULTIPLY',hoodF,1.),c,hx('d3cdc2'),'MULTIPLY');c=mix(mth('MULTIPLY',hoodF,mth('MULTIPLY',fv,rng_(Z,1.72,1.56,.10,.34))),c,hx('6b6257'))
cowF=mth('COMPARE',PID,names.index('cowl')/64,.004);c=mix(mth('MULTIPLY',cowF,.80),c,hx('6f665c'),'MULTIPLY')
# soft top light painted in, so the hood and shoulders read first
nz=nd('ShaderNodeSeparateXYZ');LK(geo.outputs['Normal'],nz.inputs[0]);c=mix(mth('MULTIPLY',mth('MULTIPLY',rng_(nz.outputs[2],.1,1.),.12),mth('MULTIPLY',isC,mth('SUBTRACT',1,ihem))),c,(1,.96,.88,1),'SCREEN')
em=nd('ShaderNodeEmission');LK(c,em.inputs[0]);out=nd('ShaderNodeOutputMaterial');LK(em.outputs[0],out.inputs[0])
im=bpy.data.images.new('col',R,R);tn=nd('ShaderNodeTexImage');tn.image=im;nt.nodes.active=tn;tn.select=True
me.materials.clear();me.materials.append(mt);me.polygons.foreach_set('material_index',[0]*len(me.polygons))
sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=SPP;sc.cycles.use_denoising=False;sc.render.bake.margin=6;act(B)
bpy.ops.object.bake(type='EMIT');im.filepath_raw='/tmp/w/color.png';im.file_format='PNG';im.save();print('BAKE',round(time.time()-T0,1))
nt.nodes.clear();a=N('ShaderNodeTexImage');a.image=im;b=N('ShaderNodeBsdfPrincipled');b.inputs['Roughness'].default_value=.9;o_=N('ShaderNodeOutputMaterial');LK(a.outputs[0],b.inputs['Base Color']);LK(b.outputs[0],o_.inputs[0]);mt.name='Hwando_Cloth'
im.pack();bpy.ops.wm.save_as_mainfile(filepath='/tmp/w/s4.blend')
