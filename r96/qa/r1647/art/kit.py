# 고유 스킬 시트용 입체 도구. 칸 256px = 3.2단위, 바닥 원점이 (128,200). f = 0..23, 닿는 순간 = 10
import sys; sys.path.insert(0,'/tmp/r1640/art')
from lib import *
from cut12 import m_chitin,m_horn,m_pale,m_steel,m_gold,m_glass,m_plain
import random
from mathutils import Euler,Vector
_tube=tube
def tube(name,P,R,mat,*a,**k): return _tube(name,P,[R]*len(P) if isinstance(R,(int,float)) else R,mat,*a,**k)
SC=2.7; TG=(0,0,.860); EL=28  # 1단위 = 94.8px, 화면 y = 200 - 83.7*Z - 44.5*Y. 칸 안: |x|<1.3, 높이<2.3
cl=lambda v,a=0.0,b=1.0:max(a,min(b,v))
def ramp(f,a,b): return cl((f-a)/(b-a))
def eo(u,p=3): return 1-(1-cl(u))**p          # 빨리 나와 천천히 멈춤
def ei(u,p=2): return cl(u)**p                 # 천천히 시작해 빨라짐
def back(u,k=1.6): u=cl(u)-1; return u*u*((k+1)*u+k)+1  # 살짝 지나쳤다 돌아옴
ZN=256 # 칸보다 큰 물건은 288·320 으로 넓혀 그린다(바닥 원점은 그대로 200)
def setup(res=320,sm=10):
    reset(res*ZN//256,sm,seed=1); camera(SC*ZN/256,(0,0,TG[2]*ZN/256),EL); rig(k=440,r=360,fill=40)
    bpy.ops.mesh.primitive_plane_add(size=40,location=(0,0,-.004)); bpy.context.object.is_holdout=True  # 땅 아래로 들어간 부분은 가려진다
def grow(name,ctrl,r0,g,mat,seed=0,n=64,tip=.03,power=.8,seg=16,lump=.10,scale=5.0):
    """자라는 줄기: ctrl 전체 가운데 g 만큼만. 끝은 늘 뾰족하다"""
    if g<=.03: return None
    P=spline(ctrl,n); m=max(6,int(n*cl(g))); P=P[:m]; R=[max(tip*.6,r0*(1-i/(m-1))**power*(.55+.45*g)+tip*.3) for i in range(m)]
    o=tube(name,P,R,mat,seg,shape=lambda u,a:1+.10*math.sin(a*3+u*17+seed)+.05*math.sin(a*7-u*23)); displace(o,lump*r0,scale,seed); return o
def thorn(at,d,l,r,mat): d=Vector(d).normalized(); at=Vector(at); return tube('th',[at-d*r*.6,at+d*l*.45,at+d*l],[r,r*.55,.004],mat,8)
def rock(at,size,mat,seed,rot=0.0,flat=1.0):
    # 깨진 돌: 공을 아무 방향의 평면으로 쳐 내 모서리를 세운다(둥근 조약돌로 보이던 것 — 심사 권고 2026-12-24). 무늬는 S 배 잘게
    S=2.8; o=prim('ico',mat,subdivisions=3,radius=size*1.16,location=at); q=Vector((1.3+seed*1.7%4,1.1+seed*2.3%4,.9+seed*.9%4)); e=Euler((rot*1.3+seed,rot*.8,rot+seed*2)); r=random.Random(seed*131+7); k3=(r.uniform(.86,1.24),r.uniform(.80,1.08),r.uniform(.82,1.10)); PL=[]
    while len(PL)<8: # 서로 비슷한 방향의 면은 버린다
        n=Vector((r.gauss(0,1),r.gauss(0,1),r.gauss(0,1))).normalized()
        if all(n.dot(m)<.72 for m,_ in PL): PL.append((n,size*r.uniform(.42,.78)))
    for v in o.data.vertices:
        c=Vector((v.co.x*k3[0],v.co.y*k3[1],v.co.z*k3[2]))
        for _ in range(2):
            for n,d in PL:
                u=c.dot(n)-d
                if u>0: c-=n*u
        v.co=c*S+q  # 무늬를 돌마다 다른 자리에서 뜬다(원점 한 점의 색으로 칠해지지 않게)
    o.scale=(1/S,1/S,flat/S); o.rotation_euler=e; q2=Vector((q.x/S,q.y/S,q.z*flat/S)); q2.rotate(e); o.location=Vector(at)-q2
    for p in o.data.polygons: p.use_smooth=False
    return o
def chunks(f,f0,n,seed,mat,size=(.05,.13),speed=(1.5,3.2),up=(2.2,4.4),src=.25,g=9.0,life=11,flat=1.0,make=None):
    """터지며 튀는 조각: 포물선, 바닥에 닿으면 구르다 가라앉음"""
    if g<=9: g=18.0; up=(up[0]*1.2,up[1]*1.2); speed=(speed[0]*1.25,speed[1]*1.25)  # 돌이 풍선처럼 떠 있지 않게: 높이는 .72 배, 떨어지는 시간은 .6 배
    r=random.Random(seed); t=(f-f0)/16
    for i in range(n):
        a=r.uniform(0,6.283); s=r.uniform(*size); v=r.uniform(*speed)*.55; vz=r.uniform(*up); q=r.uniform(.3,1)*src; k=r.uniform(.7,1.1)*life
        if t<0 or f-f0>k: continue
        z0=.08; tl=(vz+math.sqrt(vz*vz+2*g*z0))/g; tt=min(t,tl); x=math.cos(a)*(q+v*tt); y=math.sin(a)*(q+v*tt); z=max(s*.35,z0+vz*tt-.5*g*tt*tt)
        if t>tl: x+=math.cos(a)*v*.18*(1-math.exp(-(t-tl)*6)); y+=math.sin(a)*v*.18*(1-math.exp(-(t-tl)*6))
        sk=s*(1-ramp(f-f0,k*.72,k)); 
        if sk<.012: continue
        (make or rock)((x,y,z),sk,mat,i+seed,rot=(tt*9+i),flat=flat)
def dim(h,k=.5): return '#%02x%02x%02x'%tuple(int(int(h[i:i+2],16)*k) for i in (1,3,5))
def m_soil(a='#0c0908',b='#251b16',c='#46372c'): a,b,c=dim(a),dim(b),dim(c); m=M('soil'); v=coords(m); n=nz(m,v,9,8,.65,.2); return finish(m,m.ramp(n,[(.3,hx(a)),(.52,hx(b)),(.75,hx(c))]),.95,n,.8,dist=.05,spec=.08)
def m_stone(a='#17181a',b='#4a4a4a',c='#8b8880',dark=True): a,b,c=(dim(a,.62),dim(b,.62),dim(c,.62)) if dark else (a,b,c); m=M('stone'); v=coords(m); n=nz(m,v,5,9,.62,.2); n2=nz(m,v,24,5,.6); return finish(m,m.ramp(n,[(.3,hx(a)),(.52,hx(b)),(.76,hx(c))]),.82,m.math('ADD',n,m.math('MULTIPLY',n2,.4)),.7,dist=.05,spec=.3)
def m_emit(col,es=4.0,base=None): return m_plain(base or col,.4,emit=col,es=es)
def m_liquid(dark,mid,hi,rough=.10,emit=None,es=0,scale=3.2):
    m=M('liq'); v=coords(m); n=nz(m,v,scale,5,.55,.6); c=m.ramp(n,[(.32,hx(dark)),(.55,hx(mid)),(.78,hx(hi))]); m.link(c,m.b.inputs['Base Color']); m.b.inputs['Roughness'].default_value=rough; m.b.inputs['Specular IOR Level'].default_value=.8; m.b.inputs['Coat Weight'].default_value=.22; m.b.inputs['Coat Roughness'].default_value=.10
    if emit: m.b.inputs['Emission Color'].default_value=(*hx(emit),1); m.b.inputs['Emission Strength'].default_value=es
    return m
def crown(mat,r,h,spikes,seed,lean=.35,thick=.05,wob=.18,seg=150,rows=14,z0=.0,drops=0,dropv=0.0,dropk=1.0):
    """튀어 오르는 물관. 갈래마다 키·폭·기울기가 달라 고리처럼 보이지 않는다"""
    if h<=.03: return []
    rnd=random.Random(seed); cut=sorted(rnd.random() for _ in range(spikes)); cut=[(i/spikes*.62+c*.38)*6.283 for i,c in enumerate(cut)]; am=[rnd.uniform(.35,1) for _ in range(spikes)]; am[rnd.randrange(spikes)]=1; wd=[rnd.uniform(.20,.42)*(9/spikes)**.5 for _ in range(spikes)]; ln=[rnd.uniform(.5,1.5) for _ in range(spikes)]; V=[];Fc=[]
    def top(a):
        b=0;l=1
        for c,m,w,q in zip(cut,am,wd,ln):
            d=abs((a-c+3.1416)%6.283-3.1416)/w; v=m*(max(0,1-d)**2.1*.9+.10*max(0,1-d*.5))
            if v>b: b,l=v,q
        return b,l
    for side in (0,1):
        for i in range(rows+1):
            w=i/rows
            for j in range(seg):
                a=6.283*j/seg; t,l=top(a); tp=.13+.87*t; hh=h*tp*w; rr=r*(1+lean*w**1.7*(.35+.9*tp)*l+wob*.35*math.sin(a*3+seed)*w)+(thick*(1-w*.92) if side else 0); V.append((math.cos(a)*rr,math.sin(a)*rr*.92,z0+hh-.12*h*tp*l*w**6*(l>1)))
    n=(rows+1)*seg
    for side in (0,1):
        for i in range(rows):
            for j in range(seg): q=[side*n+i*seg+j,side*n+i*seg+(j+1)%seg,side*n+(i+1)*seg+(j+1)%seg,side*n+(i+1)*seg+j]; Fc.append(q if side else q[::-1])
    for j in range(seg): a,b=rows*seg+j,rows*seg+(j+1)%seg; Fc.append((a,b,n+b,n+a))
    o=obj('crown',V,Fc,mat); subsurf(o); out=[o]
    for i in range(drops):
        k=i%spikes; a=cut[k]+rnd.uniform(-.06,.06); rr=r*(1+lean*1.25*ln[k])+dropv*rnd.uniform(.25,.5); z=h*am[k]*rnd.uniform(.95,1.15)+rnd.uniform(.02,.08)+dropv*rnd.uniform(-.1,.28); q=rnd.uniform(.035,.07)*dropk
        if q<.012 or z<.03: continue
        o=prim('sph',mat,segments=14,ring_count=10,radius=q,location=(math.cos(a)*rr,math.sin(a)*rr*.92,z)); o.scale=(.82,.82,1.45); o.rotation_euler=(0,.5*math.cos(a),0); out.append(o)
    return out
def puddle(mat,r,h,seed,wob=.16,seg=64): # 바닥에 퍼진 물
    if r<=.03: return obj('none',[],[],mat)
    V=[(0,0,h)];Fc=[]; rings=[.45,.8,.95,1.0]
    for q in rings:
        for j in range(seg): a=6.283*j/seg; k=r*q*(1+wob*(math.sin(a*3+seed)*.6+math.sin(a*5+seed*2.3)*.4)); V.append((math.cos(a)*k,math.sin(a)*k,h*(1-q**4)))
    for j in range(seg): Fc.append((0,1+j,1+(j+1)%seg))
    for i in range(len(rings)-1):
        for j in range(seg): a=1+i*seg; Fc.append((a+j,a+seg+j,a+seg+(j+1)%seg,a+(j+1)%seg))
    return subsurf(obj('puddle',V,Fc,mat))
def visor(r,l,mat,at=(0,0,0),th=.022,a0=-.35,a1=3.49): # 신호등 챙: 위쪽 반만 덮는다
    n=20; V=[];Fc=[]
    for i in range(n+1):
        a=a0+(a1-a0)*i/n; k=.45+.55*math.sin(max(0,min(math.pi,a)));
        for y in (0,-l*k): V.append((math.cos(a)*r,y,math.sin(a)*r))
    for i in range(n): Fc.append((2*i,2*i+1,2*i+3,2*i+2))
    o=obj('vis',V,Fc,mat); q=o.modifiers.new('so','SOLIDIFY'); q.thickness=th; o.location=at; return o
def extr(name,poly,th,mat,smooth=False,bev=.012): # 납작한 판(x-z 평면 윤곽)을 y 로 두껍게
    n=len(poly); V=[(x,-th/2,z) for x,z in poly]+[(x,th/2,z) for x,z in poly]; Fc=[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)]; o=obj(name,V,Fc,mat,smooth); 
    if bev: bevel(o,bev,2)
    return o
def put(o,loc=(0,0,0),rot=(0,0,0),s=1.0): o.location=loc; o.rotation_euler=rot; o.scale=(s,s,s) if isinstance(s,(int,float)) else s; return o
def group(objs,loc=(0,0,0),rot=(0,0,0),s=1.0):
    e=bpy.data.objects.new('g',None); bpy.context.scene.collection.objects.link(e)
    for o in objs:
        if o: o.parent=e
    return put(e,loc,rot,s)
