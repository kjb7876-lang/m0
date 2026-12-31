# R4365 바닥의 쪽지 여섯 가지를 입체로 지어 굽는다(모형·겉면 모두 직접 제작, 밖에서 받은 것 없음).
#  PYTHONPATH=<bpy 5.3> python3 notes3d.py <작업 폴더> [이름,이름] [칸 수]   → 칸마다 PNG. 다음에 pack.py.
#  카메라는 게임과 같은 2:1 등각(내려보는 각 30도), 빛은 왼쪽 위 앞. 한 바퀴가 이어지는 12칸(살랑이는 흔들림 + 종이 끝의 펄럭임).
import bpy,sys,math,random,os
from mathutils import Euler
from PIL import Image,ImageDraw,ImageFilter
import numpy as np
OUT=sys.argv[1];os.makedirs(OUT,exist_ok=True);ONLY=sys.argv[2].split(',') if len(sys.argv)>2 and sys.argv[2] else ['note','chart','shard','report','clue','memo'];N=int(sys.argv[3]) if len(sys.argv)>3 else 12;PX=224
TAU=math.tau
def paper(seed,base,blot,w=512,h=704):
    r=np.random.default_rng(seed);a=np.ones((h,w,3))*np.array(base)
    for s,k in((8,16),(28,9),(90,6)):
        n=Image.fromarray((r.random((max(2,h//s),max(2,w//s)))*255).astype('uint8')).resize((w,h),3);a+=((np.asarray(n)/255-.5)*k*2)[...,None]
    y,x=np.mgrid[0:h,0:w];d=np.minimum(np.minimum(x,w-1-x)/w,np.minimum(y,h-1-y)/h);e=np.clip(1-d/.13,0,1)**1.6
    a=a*(1-e[...,None]*blot)+np.array([92,52,24])*e[...,None]*blot
    return Image.fromarray(np.clip(a,0,255).astype('uint8'))
def scrawl(im,box,rows,col,wid,seed,short=.6):  # 손글씨: 읽히지 않는 붓펜 줄
    d=ImageDraw.Draw(im);r=random.Random(seed);x0,y0,x1,y1=box
    for i in range(rows):
        y=y0+(y1-y0)*(i+.5)/rows;x=x0;end=x1 if i<rows-1 else x0+(x1-x0)*short
        while x<end-20:
            n=r.uniform(38,86);n=min(n,end-x);p=[(x+n*t/7,y+r.uniform(-1,1)*wid*1.25) for t in range(8)];d.line(p,fill=col,width=wid,joint='curve');x+=n+r.uniform(14,24)
    return im
def tex_note():
    im=scrawl(paper(3,(216,196,156),.62),(70,96,446,620),5,(58,34,24),21,4)
    d=ImageDraw.Draw(im,'RGBA')
    for y in(236,468):d.line((0,y,512,y),fill=(110,74,40,120),width=7);d.line((0,y+8,512,y+8),fill=(255,246,220,120),width=6)
    return im
def tex_chart():
    im=paper(5,(233,236,236),.12);d=ImageDraw.Draw(im);d.rectangle((0,0,512,150),fill=(74,104,124));d.rectangle((40,176,250,262),outline=(74,104,124),width=8);d.rectangle((282,176,472,262),outline=(74,104,124),width=8)
    for y in range(310,660,58):d.line((40,y,472,y),fill=(132,152,166),width=6)
    d.line([(40,520),(130,520),(160,440),(196,600),(232,486),(262,520),(472,520)],fill=(176,40,44),width=13,joint='curve');return im
def tex_report():
    im=paper(7,(228,220,200),.3);d=ImageDraw.Draw(im);d.rectangle((60,60,340,92),fill=(48,42,38))
    for i,y in enumerate(range(150,480,82)):
        x=60;r=random.Random(i)
        while x<430:n=r.choice((36,58,80));d.rectangle((x,y,min(450,x+n),y+24),fill=(70,62,56));x+=n+16
    d.rectangle((60,314,300,344),fill=(20,16,16));d.rectangle((180,478,300,508),fill=(20,16,16))
    s=Image.new('RGBA',im.size,(0,0,0,0));q=ImageDraw.Draw(s);q.ellipse((286,500,456,670),outline=(170,28,32,230),width=16);q.rectangle((318,572,424,598),fill=(170,28,32,230));im.paste(s,(0,0),s);return im
def tex_clue():
    im=paper(9,(208,186,146),.66);d=ImageDraw.Draw(im)
    for y in range(80,700,62):d.line((0,y,512,y),fill=(150,150,160),width=4)
    scrawl(im,(70,96,440,390),3,(120,22,24),24,12);d.ellipse((96,420,400,600),outline=(160,24,28),width=17);d.line((150,560,350,462),fill=(160,24,28),width=17);return im
def tex_memo():
    return paper(13,(222,200,160),.5)
def mat(name,col=None,img=None,rough=.8,metal=0,trans=0,emit=None,mottle=0):
    m=bpy.data.materials.new(name);m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    if col:b.inputs['Base Color'].default_value=(*[(c/255)**2.2 for c in col],1)
    if trans:b.inputs['Transmission Weight'].default_value=trans;b.inputs['IOR'].default_value=1.45
    if emit:b.inputs['Emission Color'].default_value=(*[(c/255)**2.2 for c in emit[0]],1);b.inputs['Emission Strength'].default_value=emit[1]
    if img:
        f=os.path.join(OUT,'_'+name+'.png');img.save(f);n=t.nodes.new('ShaderNodeTexImage');n.image=bpy.data.images.load(f);t.links.new(n.outputs[0],b.inputs['Base Color'])
    return m
def sheet(name,w,h,m,fn,nx=34,ny=46,thick=.012,torn=None,loc=(0,0,0)):
    """종이 한 장: fn(u,v) 가 들린 높이. torn(u) 는 위 가장자리가 찢긴 깊이."""
    V=[];UV=[]
    for j in range(ny+1):
        for i in range(nx+1):
            u=i/nx;v=j/ny;vv=v*(1-(torn(u) if torn else 0));V.append(((u-.5)*w+loc[0],(vv-.5)*h+loc[1],fn(u,vv)+loc[2]));UV.append((u,vv))
    F=[(j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i) for j in range(ny) for i in range(nx)]
    me=bpy.data.meshes.new(name);me.from_pydata(V,[],F);l=me.uv_layers.new()
    for lp in me.loops:l.data[lp.index].uv=UV[lp.vertex_index]
    o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);me.materials.append(m)
    for p in me.polygons:p.use_smooth=True
    s=o.modifiers.new('s','SOLIDIFY');s.thickness=thick;s.offset=-1;return o
def box(name,size,loc,m,bev=.02,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=rot);o=bpy.context.object;o.name=name;o.scale=size;bpy.ops.object.transform_apply(location=False,rotation=False);o.data.materials.append(m)
    if bev:b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=3
    return o
def tube(pts,r,m):
    c=bpy.data.curves.new('t','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=3;s=c.splines.new('POLY');s.points.add(len(pts)-1)
    for q,p in zip(s.points,pts):q.co=(*p,1)
    o=bpy.data.objects.new('t',c);bpy.context.collection.objects.link(o);c.materials.append(m);return o
def ragged(seed,amp):
    r=random.Random(seed);k=[r.random() for _ in range(13)]
    def f(u):x=u*12;i=min(11,int(x));t=x-i;return amp*(k[i]*(1-t)+k[i+1]*t)+(amp*.5)*max(0,1-abs(u-.3)*5)
    return f
W,Hh=1.0,1.36
def build(kind,ph):
    s=math.sin(ph);c=math.cos(ph)
    if kind=='note':
        def z(u,v):
            fold=.10*abs(((v*3)%1)-.5)*2;curl=1.5*max(0,u+v-1.38)**1.5*(1+.22*s)+1.3*max(0,(1-u)+(1-v)-1.46)**1.4*(1-.2*c);return fold+curl+.30*(u-.5)**2+.03*math.sin(u*4+ph)
        sheet('p',W,Hh,mat('note',img=tex_note(),rough=.86),z)
    elif kind=='chart':
        box('b',(1.12,1.5,.07),(0,0,-.06),mat('wood',(112,70,42),rough=.55),.04)
        sheet('p',.98,1.30,mat('chart',img=tex_chart(),rough=.7),lambda u,v:1.5*max(0,u+(1-v)-1.44)**1.5*(1+.3*s)+.012,loc=(0,-.05,0))
        st=mat('steel',(196,204,212),rough=.24,metal=1);box('c',(.50,.17,.09),(0,.66,.05),st,.03);box('c2',(.26,.13,.12),(0,.76,.06),st,.04)
    elif kind=='report':
        box('f',(1.16,1.5,.035),(.03,-.02,-.10),mat('folder',(168,120,62),rough=.75),.015)
        w=mat('page',(226,218,198));
        for i in range(3):sheet('q%d'%i,1.02,1.36,w,lambda u,v:0,nx=2,ny=2,loc=(.03-.025*i,-.03+.02*i,-.075+.025*i)).rotation_euler=(0,0,(.05,-.035,.02)[i])
        sheet('p',1.0,1.34,mat('report',img=tex_report(),rough=.8),lambda u,v:1.5*max(0,u+(1-v)-1.42)**1.5*(1+.3*s)+.008*math.sin(u*4+ph))
        red=mat('cord',(150,30,30),rough=.7);tube([(-.62,.40,-.1),(-.5,.40,.03),(.5,.40,.05),(.64,.40,-.1)],.024,red)
    elif kind=='clue':
        t=ragged(4,.20)
        def z(u,v):return .10*math.sin(u*2.6+.4)+1.5*max(0,(1-u)+(1-v)-1.42)**1.4*(1+.25*s)+.7*max(0,u+(1-v)-1.4)**1.3*(1-.25*c)+.02*math.sin(v*7+ph)
        sheet('p',1.02,1.22,mat('clue',img=tex_clue(),rough=.9),z,torn=t,nx=60)
    elif kind=='memo':
        m=mat('memo',img=tex_memo(),rough=.82);dk=mat('memo2',(176,146,104),rough=.85)
        box('b',(1.36,.96,.045),(0,0,-.03),m,.02)
        for sx in(-1,1):
            me=bpy.data.meshes.new('s');me.from_pydata([(sx*.68,-.48,.0),(sx*.68,.48,.0),(0,-.04,.035)],[],[(0,1,2) if sx<0 else (1,0,2)]);o=bpy.data.objects.new('s',me);bpy.context.collection.objects.link(o);me.materials.append(dk)
        op=.05+.05*(1+s);me=bpy.data.meshes.new('f');me.from_pydata([(-.68,.48,.012),(.68,.48,.012),(0,-.10,.05+op)],[],[(0,2,1)]);o=bpy.data.objects.new('f',me);bpy.context.collection.objects.link(o);me.materials.append(mat('flap',(208,184,140),rough=.8));q=o.modifiers.new('s','SOLIDIFY');q.thickness=.02
        wax=mat('wax',(158,20,26),rough=.5);bpy.ops.mesh.primitive_cylinder_add(radius=.19,depth=.07,location=(0,-.06,.09+op),vertices=40);o=bpy.context.object;o.data.materials.append(wax);b=o.modifiers.new('b','BEVEL');b.width=.03;b.segments=4
        bpy.ops.mesh.primitive_torus_add(major_radius=.115,minor_radius=.018,location=(0,-.06,.125+op));bpy.context.object.data.materials.append(wax)
    elif kind=='shard':
        g=mat('glass',(74,10,20),rough=.06,emit=((90,6,16),.35));e=mat('edge',(214,92,88),rough=.2,emit=((226,70,66),.8));k=mat('core',(255,214,196),emit=((255,176,156),1.7))
        P=[(-.10,-1.0),(.24,-.52),(.20,-.30),(.56,.06),(.30,.96),(.04,.56),(-.16,.72),(-.50,.10),(-.30,-.34)];n=len(P);r=[(x*.52+.02,y*.56,.17) for x,y in P];V=[(x,y,0) for x,y in P]+r+[(x*.52,y*.56,-.17) for x,y in P]
        F=[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[tuple(range(n,2*n))]+[((i+1)%n,i,2*n+i,2*n+(i+1)%n) for i in range(n)]+[tuple(reversed(range(2*n,3*n)))]
        me=bpy.data.meshes.new('g');me.from_pydata(V,[],F);o=bpy.data.objects.new('g',me);bpy.context.collection.objects.link(o);me.materials.append(g)
        for i in range(n):tube([V[n+i],V[n+(i+1)%n]],.007,e);tube([V[i],V[n+i]],.005,e);tube([V[i],V[(i+1)%n]],.008,e)
        tube([(-.10,-.30,.172),(.02,-.05,.172),(-.04,.12,.172),(.10,.40,.172)],.012,k);tube([(.02,-.05,.172),(.17,.03,.172)],.009,k)
SW={'note':.20,'chart':.16,'shard':.62,'report':.16,'clue':.24,'memo':.18}
def scene(kind,i):
    bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;ph=TAU*i/N;build(kind,ph)
    root=bpy.data.objects.new('r',None);S.collection.objects.link(root)
    for o in list(S.objects):
        if o is not root and not o.parent:o.parent=root
    up=1.02 if kind!='shard' else 1.45;root.rotation_mode='XYZ';root.rotation_euler=Euler((up+.05*math.cos(ph),.0,-.16+SW[kind]*math.sin(ph)));roll=bpy.data.objects.new('r2',None);S.collection.objects.link(roll);root.parent=roll;roll.rotation_euler=(0,.10 if kind!='shard' else .22,0)
    cam=bpy.data.objects.new('c',bpy.data.cameras.new('c'));S.collection.objects.link(cam);cam.data.type='ORTHO';cam.data.ortho_scale=2.3;d=10;a=math.radians(30);cam.location=(0,-d*math.cos(a),d*math.sin(a));cam.rotation_euler=(math.pi/2-a,0,0);S.camera=cam
    def sun(rot,p,col,ang=.12):l=bpy.data.lights.new('l','SUN');l.energy=p;l.color=col;l.angle=ang;o=bpy.data.objects.new('l',l);S.collection.objects.link(o);o.rotation_euler=rot
    sun((math.radians(48),0,math.radians(-42)),3.5,(1,.94,.84));sun((math.radians(-62),0,math.radians(28)),1.6,(.62,.74,1))
    w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.30,.33,.40,1);w.node_tree.nodes['Background'].inputs[1].default_value=.55
    R=S.render;R.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=64;S.cycles.use_denoising=False;S.cycles.sample_clamp_indirect=2;S.cycles.sample_clamp_direct=4;S.cycles.seed=3;R.threads_mode='FIXED';R.threads=1;R.film_transparent=True;R.resolution_x=R.resolution_y=PX;S.view_settings.view_transform='Standard';R.image_settings.file_format='PNG';R.image_settings.color_mode='RGBA';R.filepath=os.path.join(OUT,'%s-%02d.png'%(kind,i));bpy.ops.render.render(write_still=True)
for k in ONLY:
    for i in range(N):scene(k,i)
