# R1620 모델링 도구: 기본 도형·돌림(lathe)·관·천·부드러운 덩어리(SDF). 좌표는 게임 칸(+x = 화면 오른쪽 아래, +y = 왼쪽 아래)으로 쓰고 안에서 블렌더(Y=-y)로 바꾼다.
import sys;sys.path.insert(0,'/tmp/w/bl')
from iso import *
import bpy,bmesh,math,numpy as np,random
from mathutils import Vector,Matrix
def link(o): bpy.context.scene.collection.objects.link(o);return o
def _mesh(name,v,f,mat=None,smooth=True,uv=None):
    me=bpy.data.meshes.new(name);me.from_pydata([(x,-y,z) for x,y,z in v],[],[tuple(reversed(q)) for q in f]);me.update()
    o=link(bpy.data.objects.new(name,me))
    if mat: me.materials.append(mat)
    if smooth:
        for p in me.polygons:p.use_smooth=True
    return o
def auto(o,deg=35):
    m=o.modifiers.new('es','EDGE_SPLIT');m.split_angle=math.radians(deg);return o
def bev(o,w=.008,seg=2):
    if w>0:
        m=o.modifiers.new('b','BEVEL');m.width=w;m.segments=seg;m.limit_method='ANGLE';m.angle_limit=math.radians(40);m.harden_normals=False
    return o
def rotpt(p,rot,at):
    a=math.radians(rot);c,s=math.cos(a),math.sin(a);x,y,z=p;return(x*c-y*s+at[0],x*s+y*c+at[1],z+at[2])
def box(w,d,h,at=(0,0,0),mat=None,b=.008,rot=0,tilt=None,name='box'):
    """w = x 길이, d = y 길이, h = 높이, at = 바닥 가운데"""
    x,y=w/2,d/2;v=[(-x,-y,0),(x,-y,0),(x,y,0),(-x,y,0),(-x,-y,h),(x,-y,h),(x,y,h),(-x,y,h)]
    if tilt:
        R=Matrix.Rotation(math.radians(tilt[0]),3,'X')@Matrix.Rotation(math.radians(tilt[1]),3,'Y');v=[tuple(R@Vector(q)) for q in v]
    v=[rotpt(q,rot,at) for q in v];f=[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
    return bev(_mesh(name,v,f,mat,False),b)
def lathe(prof,at=(0,0,0),mat=None,seg=28,name='lathe',smooth=True,sx=1,sy=1,rot=0):
    v=[];f=[];n=len(prof)
    for r,z in prof:
        for i in range(seg):
            a=2*math.pi*i/seg;v.append(rotpt((r*math.cos(a)*sx,r*math.sin(a)*sy,z),rot,at))
    for j in range(n-1):
        for i in range(seg):
            k=(i+1)%seg;f.append((j*seg+i,j*seg+k,(j+1)*seg+k,(j+1)*seg+i))
    if prof[0][0]>1e-5: f.append(tuple(range(seg-1,-1,-1)))
    if prof[-1][0]>1e-5: f.append(tuple((n-1)*seg+i for i in range(seg)))
    return auto(_mesh(name,v,f,mat,smooth),40)
def cyl(r,h,at=(0,0,0),mat=None,seg=20,r2=None,b=.0,axis=None,name='cyl'):
    r2=r if r2 is None else r2
    o=lathe([(r,0),(r2,h)],(0,0,0),mat,seg,name)
    if axis=='x': M=Matrix.Rotation(math.radians(90),4,'Y')
    elif axis=='y': M=Matrix.Rotation(math.radians(90),4,'X')
    else: M=Matrix.Identity(4)
    o.matrix_world=Matrix.Translation((at[0],-at[1],at[2]))@M
    return bev(o,b) if b else o
def bez(pts,n=12):
    """캣멀-롬 곡선"""
    P=[np.array(p,float) for p in pts];P=[2*P[0]-P[1]]+P+[2*P[-1]-P[-2]];out=[]
    for i in range(1,len(P)-2):
        a,b,c,d=P[i-1:i+3]
        for k in range(n):
            t=k/n;out.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    out.append(P[-2]);return out
def tube(pts,r=.01,mat=None,seg=8,smooth_n=0,r_end=None,flat=None,name='tube',up=(0,0,1)):
    """점들을 잇는 관. flat=(폭,두께)면 납작한 띠."""
    P=bez(pts,smooth_n) if smooth_n else [np.array(p,float) for p in pts];n=len(P);v=[];f=[]
    prev=None
    for i,p in enumerate(P):
        t=P[min(i+1,n-1)]-P[max(i-1,0)];t=t/max(np.linalg.norm(t),1e-9);u=np.array(up,float) if prev is None else prev;u=u-t*np.dot(u,t)
        if np.linalg.norm(u)<1e-4: u=np.array((1.,0,0))-t*t[0]
        u/=np.linalg.norm(u);prev=u;w=np.cross(t,u);R=r+(r_end-r)*i/max(1,n-1) if r_end is not None else r
        for k in range(seg):
            a=2*math.pi*k/seg
            q=p+(u*math.cos(a)*R+w*math.sin(a)*R) if not flat else p+(w*math.cos(a)*flat[0]/2+u*math.sin(a)*flat[1]/2)
            v.append(tuple(q))
    for i in range(n-1):
        for k in range(seg):
            m=(k+1)%seg;f.append((i*seg+k,i*seg+m,(i+1)*seg+m,(i+1)*seg+k))
    f.append(tuple(range(seg-1,-1,-1)));f.append(tuple((n-1)*seg+k for k in range(seg)))
    return _mesh(name,v,f,mat,True)
def grid(fn,nu,nv,mat=None,thick=0,name='sheet',closed=False):
    """fn(u,v) → (x,y,z) 표면"""
    v=[tuple(fn(i/(nu if closed else nu-1),j/(nv-1))) for j in range(nv) for i in range(nu)];f=[]
    for j in range(nv-1):
        for i in range(nu if closed else nu-1):
            k=(i+1)%nu;f.append((j*nu+i,j*nu+k,(j+1)*nu+k,(j+1)*nu+i))
    o=_mesh(name,v,f,mat,True)
    if thick:
        m=o.modifiers.new('s','SOLIDIFY');m.thickness=thick;m.offset=0
    return o
def prism(poly,h,at=(0,0,0),mat=None,b=.005,rot=0,axis='z',name='prism'):
    """2차원 다각형을 h 만큼 세운다. axis z: 눕힌 판, x: (y,z) 단면을 x 로, y: (x,z) 단면을 y 로"""
    n=len(poly)
    def P(a,b_,t): return {'z':(a,b_,t),'x':(t,a,b_),'y':(a,t,b_)}[axis]
    v=[rotpt(P(a,q,0),rot,at) for a,q in poly]+[rotpt(P(a,q,h),rot,at) for a,q in poly];f=[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
    o=_mesh(name,v,f,mat,False);bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(o.data);bm.free();return bev(o,b)
def text(s,size,at,mat,rot=(90,0,0),ext=.004,font=None,align='CENTER'):
    c=bpy.data.curves.new('t','FONT');c.body=s;c.size=size;c.extrude=ext;c.align_x=align;c.align_y='CENTER'
    if font: c.font=bpy.data.fonts.load(font,check_existing=True)
    o=link(bpy.data.objects.new('t',c));o.location=(at[0],-at[1],at[2]);o.rotation_euler=[math.radians(a) for a in rot];c.materials.append(mat);return o
# ---- 부드러운 덩어리(SDF → marching cubes) -------------------------------------------------
class F:
    """거리장: f(p: Nx3) → N"""
    def __init__(s,fn): s.fn=fn
    def __call__(s,p): return s.fn(p)
    def u(s,o,k=.03):
        def f(p):
            a,b=s(p),o(p)
            if k<=0: return np.minimum(a,b)
            h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
        return F(f)
    def cut(s,o,k=.0):
        def f(p):
            a,b=s(p),-o(p)
            if k<=0: return np.maximum(a,b)
            h=np.clip(.5-.5*(a-b)/k,0,1);return a*(1-h)+b*h+k*h*(1-h)
        return F(f)
    def disp(s,g): return F(lambda p:s(p)+g(p))
def cap(a,b,ra,rb=None):
    a=np.array(a,float);b=np.array(b,float);rb=ra if rb is None else rb
    def f(p):
        ab=b-a;t=np.clip(((p-a)@ab)/max(ab@ab,1e-9),0,1);return np.linalg.norm(p-a-t[:,None]*ab,axis=1)-(ra+(rb-ra)*t)
    return F(f)
def ell(c,r):
    c=np.array(c,float);r=np.array(r,float)
    def f(p):
        q=(p-c)/r;k0=np.linalg.norm(q,axis=1);k1=np.linalg.norm(q/r,axis=1);return k0*(k0-1)/np.maximum(k1,1e-6)
    return F(f)
def rbox(c,h,r=.02):
    c=np.array(c,float);h=np.array(h,float)-r
    def f(p):
        q=np.abs(p-c)-h;return np.linalg.norm(np.maximum(q,0),axis=1)+np.minimum(q.max(1),0)-r
    return F(f)
def cone(z0,z1,r0,r1,cx=0,cy=0,sx=1,sy=1,wave=0,n=9,ph=0,bend=(0,0),curve=1.0,seed=0):
    """치마·망토: 높이마다 반지름이 바뀌고 아래로 갈수록 주름(wave)이 깊다"""
    rs=np.random.RandomState(seed);amp=rs.uniform(.6,1.2,3);ofs=rs.uniform(0,6.28,3)
    def f(p):
        t=np.clip((p[:,2]-z0)/(z1-z0),0,1);tt=t**curve;x=(p[:,0]-cx-bend[0]*(1-t))/sx;y=(p[:,1]-cy-bend[1]*(1-t))/sy;a=np.arctan2(y,x);R=r0+(r1-r0)*tt
        w=wave*(1-t)**1.2*(amp[0]*np.sin(n*a+ph+ofs[0])+.55*amp[1]*np.sin((2*n+1)*a+ofs[1])+.35*amp[2]*np.sin((n//2+1)*a+ofs[2]))
        d=np.hypot(x,y)-R-w;dz=np.maximum(z0-p[:,2],p[:,2]-z1);return np.maximum(d*.72,dz)
    return F(f)
def solid(field,lo,hi,step=.012,mat=None,name='sdf',smooth=2):
    from skimage.measure import marching_cubes
    lo=np.array(lo,float);hi=np.array(hi,float);n=np.maximum(np.ceil((hi-lo)/step).astype(int)+1,4);ax=[lo[i]+np.arange(n[i])*step for i in range(3)]
    G=np.stack(np.meshgrid(*ax,indexing='ij'),-1).reshape(-1,3);V=np.concatenate([field(q) for q in np.array_split(G,max(1,len(G)//200000))]).reshape(n)
    if V.min()>=0: raise ValueError('empty sdf '+name)
    V=np.pad(V,1,constant_values=step)
    v,f,_,_=marching_cubes(V,0,spacing=(step,)*3);v=v+lo-step
    o=_mesh(name,v.tolist(),[tuple(q) for q in f],mat,True)
    bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(o.data);bm.free()
    if smooth:
        m=o.modifiers.new('sm','SMOOTH');m.factor=.5;m.iterations=smooth
    return o
def move(os,at=(0,0,0),rot=0,scale=1):
    """물건 묶음을 제자리에서 돌리고 옮긴다(게임 좌표, rot = +x→+y 방향 도)"""
    T=Matrix.Translation((at[0],-at[1],at[2]))@Matrix.Rotation(-math.radians(rot),4,'Z')@Matrix.Scale(scale,4)
    for o in os:o.matrix_world=T@o.matrix_world
    return os
class group:
    """with group() as g: … 뒤에 g.objs 로 새로 생긴 것만 받는다"""
    def __enter__(s): s.b=set(bpy.data.objects);s.objs=[];return s
    def __exit__(s,*a):
        bpy.context.view_layer.update();s.objs=[o for o in bpy.data.objects if o not in s.b]
def dup(os,at=(0,0,0),rot=0,scale=1):
    out=[]
    for o in os:
        c=o.copy();link(c);out.append(c)
    return move(out,at,rot,scale)
TEXROOT='/tmp/w/tex'
def tex(tid,res='1k'):
    """Poly Haven CC0 재질: diff·nor 경로"""
    import json,os,urllib.request,hashlib
    d=f'{TEXROOT}/{tid}';j=f'{d}/{tid}.json'
    if not os.path.exists(j):
        os.makedirs(d,exist_ok=True);UA={'User-Agent':'asset-fetch/1.0'};g=lambda u:urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=60).read()
        q=json.loads(g(f'https://api.polyhaven.com/files/{tid}'));r={'id':tid,'license':'CC0-1.0','url':f'https://polyhaven.com/a/{tid}','files':{}}
        for key,names in (('diff',('Diffuse','diff','Color')),('nor',('nor_gl','Normal')),('rough',('Rough','arm')),('disp',('Displacement','disp'))):
            for n in names:
                if n in q and res in q[n]:
                    v=q[n][res];v=v.get('jpg') or v.get('png') or next(iter(v.values()));b=g(v['url']);p=f"{d}/{key}.{v['url'].rsplit('.',1)[1]}";open(p,'wb').write(b);r['files'][key]={'path':p,'sha256':hashlib.sha256(b).hexdigest(),'bytes':len(b),'src':v['url']};break
        json.dump(r,open(j,'w'))
    r=json.load(open(j));return {k:v['path'] for k,v in r['files'].items()}
def tm(name,tid,scale=1.0,color=(.5,.5,.5),rough=.7,bump=.5,rot=(0,0,0),**k):
    t=tex(tid);return mat(name,color=color,rough=rough,tex={'diff':t['diff'],'nor':t.get('nor'),'rot':rot},scale=scale,bump=bump,**k)
