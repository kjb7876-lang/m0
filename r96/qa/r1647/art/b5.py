# R1647 스토리 보스 그림 다시 5(7부 문·6부·8부·교단 중간보스): 부딪힌 뒤 10~16칸에 부서지고 휘고 무너진다
from b4 import *
from mathutils import Matrix
def stab(p,t,tl,to,q1,turns=1,ax=(1,0,0),g=12.0,quiver=.12): # 던져져 돌다가 to 자리에 q1 자세로 꽂혀 떤다
    e,ce,sz=p
    if t<=0: return
    to=Vector(to); u=min(1,t/tl); q=min(t,tl); vz=(to.z-ce.z)/tl+.5*g*tl; e.location=(ce.x+(to.x-ce.x)*u,ce.y+(to.y-ce.y)*u,ce.z+vz*q-.5*g*q*q); w=max(0,t-tl); e.rotation_mode='QUATERNION'
    e.rotation_quaternion=Quaternion((0,1,0),quiver*math.sin(w*30)*math.exp(-w*8))@Quaternion(Vector(ax).normalized(),2*math.pi*turns*u)@Quaternion().slerp(q1,sm(u))
def chain(P,mat,r=.066,th=.020,gap=.118): # 줄 P 를 따라 고리를 번갈아 세워 놓은 사슬
    d=0; nx=gap*.5; i=0; out=[]
    for a,b in zip(P,P[1:]):
        L=(b-a).length
        while nx<=d+L and L>1e-6:
            p=a.lerp(b,(nx-d)/L); t=(b-a).normalized(); q=prim('tor',mat,major_radius=r,minor_radius=th,location=p,major_segments=20,minor_segments=8); q.scale=(1.35,1,1); q.rotation_mode='QUATERNION'; q.rotation_quaternion=Vector((1,0,0)).rotation_difference(t)@Quaternion((1,0,0),math.pi/2*(i%2)+.12); out.append(q); nx+=gap; i+=1
        d+=L
    return out
def mould(o,fn,cuts=3,flat=True): # 물건을 잘게 나눈 뒤 점마다 fn 으로 옮겨 구긴다
    bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.subdivide_edges(bm,edges=[e for e in bm.edges if e.calc_length()>.10],cuts=cuts,use_grid_fill=True)
    for v in bm.verts: v.co=fn(v.co.copy())
    bm.to_mesh(me); bm.free(); o.modifiers.clear(); o.data=me
    for p in me.polygons: p.use_smooth=not flat
    return o
def bow(h): # 길이에 대한 높이 비율 h 를 만드는 휨(각)
    a,b=0.0,2.35
    for _ in range(26):
        m=(a+b)/2; v=sum(math.cos(m*math.cos(math.pi*(i+.5)/40)) for i in range(40))/40
        if v>h: a=m
        else: b=m
    return a
def goldport2(f): # 질서의 방벽: 떨어진 금빛 창살문이 들보 무게에 눌려 창살이 배처럼 휘고, 들보가 땅에 닿으며 부서진다
    F0,F1=10.4,13.4
    if f<F0: return s5.goldport(f)
    go=m_gold('#1a1006','#6e5220','#d6b260',.34); dg=m_gold('#0c0804','#3a2a12','#8a6a34',.6); W=.86; S=.97; O=made(s5.goldport,10.3); g=empt(O)[0]; rk=[o for o in O if o is not g]; bpy.context.view_layer.update(); ra=sorted(named([g],'Cube'),key=lambda o:o.matrix_world.translation.z); sp=named([g],'Sphere'); jw=max(sp,key=lambda o:o.matrix_world.translation.z); bits=[o for o in sp if o is not jw]+named([g],'Torus'); dimall(1-.93*ramp(f,11.4,14)); kill(named([g],'b','sp'))
    h=keys(f,[(F0,1.0),(11.1,.94),(11.6,.90),(F1,.24),(14.0,.31),(14.8,.24),(23,.22)])[0]; L=1.30*S; A=bow(h); n=36; tr=.02*math.sin(f*7)*(f<11.8)
    AZ=(math.pi,math.pi+.95,math.pi-.75,-math.pi/2-.15,.70,-.95,0.0); pop=ramp(f,13.6,16.5)
    for i in range(7): # 배처럼 불룩해지는 창살
        x=-W+i*W/3; b=Vector((x*.97,x*.137,.03)); d=Vector((math.cos(AZ[i]),math.sin(AZ[i]),0)); a_=A*(1+.10*((i*3)%4-1.5)/1.5*(1-h)); P=[b+Vector((0,0,.0))]
        for j in range(n): u=(j+.5)/n; q=a_*math.cos(math.pi*u); P.append(P[-1]+(d*math.sin(q)+Vector((0,0,math.cos(q))))*(L/n))
        k=1-.0*pop; o=[tube('b',P,.042*S,go,12)]; q=tube('sp',[P[0]+Vector((0,0,.05)),P[0]-Vector((0,0,.03)),P[0]-Vector((0,0,.26))],[.076,.070,.004],go,10); o.append(q)
    top=[ra[2],jw]+named([g],'ar'); e,ce,sz=whole(top); dz=-(1-h)*L; tl=.10*math.sin(math.pi*ramp(f,11.2,F1))*(1 if f<F1 else 0)+tr; e.location=ce+Vector((.03*ramp(f,11,F1),-.02,dz)); e.rotation_euler=(-.10*ramp(f,11.2,F1),tl,0)
    if f>=F1: throw(cut([e],9,5,dg,c=(0,0,.4),jag=.12),T(f,F1),3,c=(0,.25,.1),out=.95,up=(1.0,2.8),spin=4.5,g=13,shrink=1-ramp(f,20,23))
    throw(cut([ra[0]],4,2,dg),T(f,11.2),8,c=(0,.5,.3),out=.75,up=(.6,1.8),spin=3,g=12); throw(cut([ra[1]],5,3,dg),T(f,11.5),9,c=(0,.5,.6),out=.95,up=(.8,2.4),spin=4,g=12); throw([whole([o]) for o in bits],T(f,11.2),6,c=(0,.4,.6),out=1.5,up=(-1.6,.9),spin=8,g=16)
    for i,o in enumerate(rk): o.location.z+=.10*math.sin(math.pi*ramp(f,F1,F1+2+.3*(i%3)))-.2*ramp(f,19,23)
    chunks(f,F1,14,3,m_stone(),size=(.04,.10),speed=(1.2,2.4),up=(1.8,3.8),src=.7)
def compass2(f): # 위조 귀환좌표: 유리가 터지며 붉은 바늘이 튕겨 나가 땅에 꽂히고, 껍데기만 동전처럼 휘돌다 눕는다
    F0=10.2
    if f<F0: return s6.compass(f)
    O=made(s6.compass,10.0); g=empt(O)[0]; rest_(O,[g]); bpy.context.view_layer.update(); nd=[c for c in g.children if c.type=='EMPTY'][0]; d0=(named([nd],'n1')[0].matrix_world.to_3x3()@Vector((0,0,1))).normalized(); p=whole([nd]); t=T(f,F0); gs=m_plain('#a9b8b2',.06,spec=1); R0=g.matrix_world.copy()
    q=prim('cyl',gs,vertices=44,radius=.61,depth=.018); q.matrix_world=R0@Matrix.Translation((0,0,.15)); throw(cut([q],30,4,gs,c=(0,0,.7),near=.5,jag=.1),t,5,c=(0,.25,.6),out=1.40,up=(.6,3.0),spin=11,g=21,shrink=.80-.80*ramp(f,16,19.5))
    a=ramp(f,F0,11.4); th=keys(f,[(F0,.62),(11.4,1.24)])[0] if f<11.4 else 1.24*(1-ramp(f,11.4,17.4))**.85; ph=-math.pi/2+9.6*ei(ramp(f,11.2,17.4),1.45); k=Vector((-math.sin(ph),math.cos(ph),0)); N=Vector((math.sin(th)*math.cos(ph),math.sin(th)*math.sin(ph),0)); C=.78*math.sin(th)+.13*math.cos(th)+.03+.24*math.sin(math.pi*a)*(a<1); g.rotation_mode='QUATERNION'; g.rotation_quaternion=Quaternion(k,th)@Quaternion((0,0,1),.12+.5*ramp(f,11.4,17.4)); g.location=(-.08*ramp(f,F0,12)-N.x*.10,.02-N.y*.10,C-.6*ei(ramp(f,19,23)))
    stab(p,t,.235,(.86,-.28,.40),d0.rotation_difference(Vector((.42,-.10,1)).normalized()),2,(.3,1,.2),g=17,quiver=.30)
def silvernail2(f): # 백은 봉인선: 팽팽하던 사슬이 한쪽씩 끊어져 채찍처럼 튀고, 끌려 기운 은못이 목부터 깨진다
    F0,F1,F2=10.6,11.3,12.8
    if f<F0: return s6.silvernail(f)
    si=m_steel('#2a3036','#8a96a0','#f0f6fa',rust=0,rough=.2); inn=m_steel('#4a5560','#b8c6d0','#ffffff',rust=0,rough=.35); O=made(s6.silvernail,10.6); g=empt(O)[0]; rk=[o for o in O if o.name.startswith('Ico')]; pg=[o for o in O if o.name.startswith('pg')]; rest_(O,[g]+rk+pg); dimall(1-.9*ramp(f,12,16)); an=.05*math.sin(f*5.5)*ramp(f,10.6,11.2)*(f<F1)+.44*eo(ramp(f,F1,F2),2.2)*(f>=F1); g.rotation_euler=(-.04*(f>=F1),an,.3); bpy.context.view_layer.update(); H=Vector((math.sin(an)*.97,-.06,math.cos(an)*.97))
    if f>=F2: throw(cut([g],15,4,inn,c=tuple(H),near=.7,jag=.14),T(f,F2),5,c=(.05,.2,.4),out=1.15,up=(-.6,1.2),spin=8,g=24,shrink=1-ramp(f,20.5,23),delay=lambda c:.06*max(0,1-c.z))
    def tight(s,sag): # 팽팽한 사슬
        A=H+Vector((s*.10,0,.02)); B=Vector((s*1.06,-.10,.05)); return [A.lerp(B,i/30)-Vector((0,0,sag*math.sin(math.pi*i/30))) for i in range(31)]
    def lash(s,t0,L): # 끊긴 끝이 말뚝 쪽으로 튀어 올랐다 늘어진다
        a0,k1,k2=keys(f,[(t0,.70,0,0),(t0+1.0,1.15,2.6,1.0),(t0+2.3,1.45,1.9,-3.2),(t0+4.0,.34,-.9,.9),(t0+5.2,.06,.10,-.10),(23,.05,.1,-.1)]); P=limb((-1.06,-.10,.05),L,a0,k1,k2,60,y=.22,floor=.045); return [Vector((p.x*-s,p.y,max(.04,p.z))) for p in P]
    if f<F1: chain(tight(-1,.02),si)
    else: chain(lash(-1,F1,1.30),si)
    if f<F2: chain(tight(1,.03+.10*ramp(f,F1,F2)),si)
    else: chain(lash(1,F2,1.16),si)
    for t0,x in ((F1,-.10),(F2,.45)): at((x,0,.8),chunks,f,t0,9,7+int(t0),inn,size=(.018,.045),speed=(1.0,2.6),up=(1.6,3.6),src=.12,life=8)
def shade(P,t,seed,drift=(-1.0,0,1.2),life=(.22,.42)): # 조각이 그림자처럼 흩어지며 사라진다
    r=random.Random(seed)
    for i,(e,ce,sz) in enumerate(P):
        v=Vector(drift)*r.uniform(.35,1.25)+Vector((r.uniform(-.5,.5),r.uniform(-.5,.3),r.uniform(-.5,.9))); dl=r.uniform(0,.10); u=max(0,t-dl); L=r.uniform(*life); d=(1-math.exp(-3.0*u))/3.0; k=max(.001,1-cl(u/L)**1.6); e.location=ce+v*d*1.6+Vector((.05*math.sin(u*18+i),0,0)); a=u*r.uniform(-9,9); e.rotation_euler=(a,a*.7,a*.4); e.scale=(k*(1+.5*u),k,k)
def mimicblade2(f): # 환수검 모사: 벤 칼이 되돌아 한 번 더 크게 베고, 흉내가 풀리며 칼날이 그림자 조각으로 흩어진다
    F0,F1=10.3,13.0
    if f<F0: return s6.mimicblade(f)
    bk=m_steel('#050508','#1c1e2c','#7a86a8',rust=0,rough=.2); em=m_emit('#d84a5a',1.2+3.4*(1-ramp(f,13,17)),'#3a0a12'); go=m_gold('#14100a','#4a3a20','#94804e',.4); wr=m_plain('#0e0a10',.7); inn=m_plain('#a03048',.4,emit='#d84a5a',es=2.2*(1-ramp(f,13.4,16)))
    def pose(q): an,dx,z=keys(q,[(F0,1.25,0,.52),(11.3,1.62,.10,.46),(12.5,-1.16,.34,.62),(13.1,-1.40,.36,.50),(14.2,-1.30,.36,.52),(23,-1.3,.36,.52)]); return (dx-.12*math.sin(an),-.05,z),(0,an,.12)
    e=node(group(hwando(bk,em,go,wr),(0,0,0),(0,0,0),.98)); l,r_=pose(f); put(e,l,r_,1)
    if 11.3<f<14.2: # 따라오는 허상
        for i,(lag,es) in enumerate(((.38,.34),(.76,.16))):
            gh=m_emit('#5a1c2c',es*(1-ramp(f,13,14.2)),'#14050a'); l2,r2=pose(max(11.3,f-lag)); 
            if abs(r2[1]-r_[1])>.06: h=hw(gh); e2=node(group(h,(0,0,0),(0,0,0),1.0)); put(e2,(l2[0],l2[1]+.08*(i+1),l2[2]),r2,1)
    if f>=F1:
        bl=named([e],'bl','ed'); hl=named([e],'gd','hn','Sphere'); bpy.context.view_layer.update(); p=whole(hl); shade(cut(bl,26,3,inn,jag=.16),T(f,F1),4,(-1.1,-.1,1.5)); fly(p,T(f,F1),(-.35,-.2,1.6),(1.0,-5.5,2),g=13,rest=.08,lay=(1.45,-1.6,.4))
    so=m_soil()
    for i in range(7): a=i*.898; k=1-ei(ramp(f,18,23)); rock((math.cos(a)*.40,math.sin(a)*.26,.02),(.08+.04*(i%3))*k+.001,so,i,rot=k,flat=.6)
    chunks(f,12.4,12,9,so,size=(.03,.08),speed=(1.2,2.4),up=(1.4,3.2),src=.9)
def hw(m): # 허상: 칼 모양 한 빛깔
    return s6.hwando(m,m,m,m)
from s6 import hwando
def sedan2(f): # 파란불 역주행: 앞머리가 들이받혀 구겨지고 보닛이 접혀 솟는다. 꽁무니가 들렸다 '쿵' 떨어지며 바퀴와 유리가 튄다
    F0=10.0
    if f<F0: return s6.sedan(f)
    bd=m_plain('#5c666c',.24,metal=.65,spec=.7); gl=m_plain('#9ab4bc',.05,spec=1); dk=m_plain('#07090b',.4,spec=.6); wa=m_liquid('#0a1418','#35525c','#a8c8d0',.08); inn=m_plain('#1a1e20',.6); O=made(s6.sedan,10.0); g=[o for o in O if o.name.split('.')[0]=='g' and named([o],'b')][0]; rest_(O,[g]); c=eo(ramp(f,10,11.4),2); dimall(1-.96*ramp(f,10.2,11.6)*(.6+.4*(int(f*2)%2)) if f<13 else .03); q=lambda *n:[o for o in g.children if o.name in n]
    from mathutils import noise
    def cr(v): # 앞쪽이 주름지며 짧아진다
        k=cl((-.22-v.y)/.78); z=noise.noise(Vector((v.x*4.2,v.y*5.0,v.z*4.0+3))); w=noise.noise(Vector((v.x*9+7,v.y*9,v.z*7))); return Vector((v.x*(1+.10*c*k)+.10*c*k*z,v.y+.46*c*k,v.z+c*k*(.13*z+.07*w+.05*(v.z>.4))))
    mould(named([g],'b')[0],cr,4)
    for o in q('Cube','Cube.001','Cube.003','Cube.004','Cube.006','Cube.008','Cube.009','Cube.010'): o.location.y+=.44*c; o.location.z+=.05*c*(1 if o.location.x>0 else -.6); o.rotation_euler=(.3*c,.2*c*(1 if o.location.x>0 else -1),0)
    hd=cube(bd,(.84,.50,.026),(0,-.25,0),bev=.01); mould(hd,lambda v:Vector((v.x,v.y,v.z-.10*c*math.cos(v.y*6.3+.2)*(.6+.4*math.cos(v.x*3))+.03*c*noise.noise(v*6))),5); e=node(group([hd])); op=1.02*eo(ramp(f,10.0,11.6),2)+.16*math.sin((f-11)*2.2)*math.exp(-(f-11)*.5)*(f>11); put(e,(0,-.42,.585),(-op,0,.05*c),1); e.parent=g
    whs=named([g],'Cylinder'); wh=[o for o in whs if o.name in ('Cylinder.004','Cylinder.005')]; bm=q('Cube.007'); ws=named([g],'ws'); lt=q('Cube.003')
    bpy.context.view_layer.update(); t=T(f,10.2); W1=whole(wh); B1=whole(bm); GS=cut(ws,16,3,gl,jag=.1)
    r=.44*eo(ramp(f,10.0,11.7),2)*(1-ei(ramp(f,11.7,13.3),1.9))+.05*math.sin(math.pi*ramp(f,13.3,14.6)); yw=-.24*eo(ramp(f,10,13.3),1.6); P=g.matrix_world@Vector((0,-.38,.0)); p=piv([g],P); ax=(g.matrix_world.to_3x3()@Vector((1,0,0))).normalized(); p.rotation_mode='QUATERNION'; p.rotation_quaternion=Quaternion((0,0,1),yw)@Quaternion(ax,r); p.location=P+Vector((.16*c,.20*c,-1.2*ei(ramp(f,19,23))))
    fly(W1,t,(1.22,-.22,2.5),(0,9,3.2),g=15,rest=.09,lay=(.05,1.50,1.2),bounce=.34); fly(B1,t,(-.88,-.22,2.0),(3,2.5,5),g=16,rest=.05,lay=(.1,.05,2.0)); throw(GS,t,6,c=(.2,.6,.5),out=1.2,up=(.8,2.6),spin=9,g=18,shrink=1-ramp(f,17,20))
    k=eo(ramp(f,9.0,11.0))*(1-ei(ramp(f,12,15.5)))
    if k>.03:
        for s in (-1,1): group(crown(wa,.30+.03*(f-10),.44*k,8,5+s,lean=1.0,drops=5,dropv=.5*ramp(f,10,15)),(s*.46-.12,-.30,0),(0,s*.25,0),1)
    k=eo(ramp(f,13.1,14.1))*(1-ei(ramp(f,14.4,17.4)))
    if k>.03: group(crown(wa,.46+.04*(f-13),.26*k,17,9,lean=.7,drops=9,dropv=.4*ramp(f,13.3,17),dropk=.8),(.18,.20,0))
    chunks(f,10.1,12,4,inn,size=(.02,.06),speed=(1.4,3.2),up=(1.6,3.8),src=.3)
def roomkey2(f): # 공실장부 말소: 꽂힌 열쇠가 자물쇠를 비틀듯 돌아가다 부러지고, 이름 지워진 나무 패가 튕겨 올라 결대로 쪼개진다
    F0,F1,F2=10.4,11.9,14.1
    if f<F0: return s6.roomkey(f)
    inn=m_steel('#3a3834','#8a857c','#e6dfce',rust=0,rough=.4); wd=m_soil('#2a180e','#7a4e2e','#c89468'); O=made(s6.roomkey,min(f,F1)); E=empt(O); k_=[o for o in E if named([o],'sf')][0]; tg=[o for o in E if o is not k_][0]; rk=[o for o in O if o not in E]; u=ramp(f,F0,F1); tw=-.30*math.sin(math.pi*ramp(f,F0,11.0))+1.35*ei(ramp(f,10.9,F1),1.8); k_.rotation_euler.z+=tw; k_.rotation_euler.y+=.05*math.sin(f*9)*u*(f<F1); bpy.context.view_layer.update()
    if f>=F1:
        t=T(f,F1); a,b=halves([k_],(0,0,.52),(.30,.1,1),inn); fly(a,t,(-.85,-.35,2.5),(1.0,-8.0,1.2),g=19,rest=.10,lay=(1.35,-2.2,.3),bounce=.30); e,ce,sz=b; e.rotation_euler=(0,.16*eo(ramp(f,F1,F1+1.6)),0)
        g1=whole([tg]); tt=min(t,T(F2,F1)); fly(g1,tt,(.60,-.45,4.2),(-3.6,8.6,1.6),g=19,rest=.12,lay=(-1.42,6.2,.35),bounce=0)
        if f>=F2: bpy.context.view_layer.update(); c=g1[0].matrix_world.translation.copy(); xa=(g1[0].matrix_world.to_3x3()@Vector((1,0,0))).normalized(); A,B=halves([g1[0]],c,xa,wd); fly(A,T(f,F2),tuple(xa*1.2+Vector((.2,-.1,.9))),(2.2,4.4,.8),g=19,rest=.07,lay=(.1,.12,.35)); fly(B,T(f,F2),tuple(xa*-1.2+Vector((.2,-.1,.5))),(-1.8,-3.6,-1.0),g=19,rest=.07,lay=(-.1,-.1,-.4))
    chunks(f,F1,10,6,inn,size=(.018,.045),speed=(1.0,2.4),up=(1.8,3.8),src=.10); 
    if f>=F2: at((.62,-.25,0),chunks,f,F2,12,8,wd,size=(.02,.06),speed=(.9,2.2),up=(1.4,3.0),src=.2,life=8)
    for i,o in enumerate(rk): o.location.z-=.2*ramp(f,18.5,23)
def linkring2(f): # 인과 고리: 맞물린 두 고리가 서로를 잡아당기다 마디마다 끊어져 푸른 불씨로 튄다
    F0,F1=10.0,11.7
    if f<F0: return s6.linkring(f)
    inn=m_plain('#0c141a',.4,emit='#3f9ac4',es=.75*(1-ramp(f,12.0,14.5))); O=made(s6.linkring,10.0); g=empt(O); rest_(O,g); u=ei(ramp(f,F0,F1),1.5); jt=.03*math.sin(f*8.5)*ramp(f,10.4,F1)*(f<F1); dimall(1+.6*ramp(f,10.4,F1) if f<F1 else 1-.92*ramp(f,12.4,17))
    for i,e in enumerate(g):
        s=1 if e.location.x>0 else -1; e.location.x+=s*(.17*u)+jt; e.location.z+=.12*u; e.scale=(1.0+.16*u,1,1.0-.08*u); e.rotation_euler.y+=s*.55*u; e.children[0].rotation_euler.y+=-s*1.5*u
    if f>=F1:
        P=cut(g,26,5,inn,c=(0,0,.95),near=.2,jag=.10); throw(P,T(f,F1),4,c=(0,.1,.55),out=.84,up=(-.6,1.6),spin=9,g=23,shrink=1-ramp(f,19,22.5))
def chipaltar2(f): # 칩 제단: 네 가시가 이빨처럼 제단을 물어 부수고, 홀로 떠오른 칩이 헛돌다 갈라진다
    F0,F1,F2=10.4,11.9,14.0
    if f<F0: return s6.chipaltar(f)
    st=m_stone('#07080a','#22242a','#54565f'); em=m_emit('#ff3a30',3.4*(1-ramp(f,13,17))+.1,'#3a0808'); O=made(s6.chipaltar,10.4); fw=sorted([o for o in O if o.name.startswith('fw')],key=lambda o:o.name); fe=sorted([o for o in O if o.name.startswith('fe')],key=lambda o:o.name); al=empt(O)[0]; rk=[o for o in O if o.name.startswith('Ico')]; ch=[c for c in al.children if c.type=='EMPTY'][0]
    bpy.context.view_layer.update(); mc=ch.matrix_world.copy(); chip=whole([ch]); dimall(1+.5*ramp(f,10.6,F1) if f<F1 else max(.05,1.5-1.5*ramp(f,F1+.4,16)))
    for i in range(4):
        a=i*math.pi/2+.34+math.pi/4; x,y=math.cos(a)*.86,math.sin(a)*.74; p=piv([fw[i]]+fe[3*i:3*i+3],(x,y,0)); an=keys(f,[(F0,0),(11.0,-.20),(F1,.70),(12.6,.58),(14.5,.62),(23,.62)])[0]; turn(p,math.atan2(-y,-x),an,(x,y,-1.5*ei(ramp(f,13.6,18.5),1.6)))
    if f>=F1: throw(cut([al],20,6,st,c=(0,0,.7),near=.2,jag=.12),T(f,F1),7,c=(0,.10,.2),out=.80,up=(.3,2.4),spin=4,g=12,shrink=1-ramp(f,20,23),delay=lambda c:.05*max(0,1-c.z))
    else: al.location.x+=.02*math.sin(f*8)*ramp(f,11,F1)
    e,ce,sz=chip; ris=eo(ramp(f,10.6,13.4),2); hv=Vector((ce.x,ce.y-.04,ce.z+.34*ris+.03*math.sin(f*2))); e.rotation_mode='QUATERNION'; e.location=hv; e.rotation_quaternion=Quaternion((.35*ris,.1,1),7.5*ei(ramp(f,10.6,F2),1.5))
    if f>=F2: throw(cut([e],12,3,em,c=tuple(hv),near=.3,jag=.10),T(f,F2),5,c=(hv.x,hv.y+.15,hv.z-.1),out=1.25,up=(-.6,1.4),spin=9,g=22,shrink=1-ramp(f,18.5,22))
    for i,o in enumerate(rk): o.location.z+=.12*math.sin(math.pi*ramp(f,F1,F1+2+.3*(i%3)))-.25*ramp(f,18.5,23)
    chunks(f,F1,14,5,st,size=(.03,.09),speed=(1.0,2.2),up=(1.8,3.8),src=.5)
def trimask2(f): # 삼중자아: 갈라져 돌던 세 얼굴이 하나로 겹치려 달려들어 맞부딪치고, 금빛 조각으로 깨진다
    F0,F1=10.0,12.6
    if f<F0: return s6.trimask(f)
    inn=m_plain('#5a3a10',.45,metal=.5,spec=.5); O=made(s6.trimask,10.0); g=empt(O)[0]; rest_(O,[g]); nd=[c for c in g.children if c.type=='EMPTY']; R,ti,sp,lf=keys(f,[(F0,-.487,-.273,0,0),(11.3,-.74,-.52,1.05,.10),(F1,-.06,.20,2.50,.06),(23,-.06,.2,2.5,.06)]); jt=.02*math.sin(f*9)*ramp(f,11,F1)*(f<F1); dimall(1+.5*ramp(f,10,F1) if f<F1 else max(.04,1.3-1.3*ramp(f,F1,15.5)))
    for n in nd: n.rotation_euler.z+=sp; n.location.z+=lf; q=n.children[0]; q.location.y=R+jt; q.rotation_euler.x=ti
    bpy.context.view_layer.update()
    if f>=F1:
        P=cut(nd,30,8,inn,c=(0,0,1.1),near=.25,jag=.12); throw(P,T(f,F1),6,c=(0,.16,.75),out=1.6,up=(-.4,2.5),spin=9,g=18,shrink=1-ramp(f,19.5,22.8)); an=.10*math.sin(f*3)*(f<13)+fallen(f,13.0,15.8,2.0,1.38,.10); q=piv([g],(0,.05,.05)); turn(q,.55,an,(0,.05,.06+.05*ramp(f,13,15.8)-.8*ei(ramp(f,19.5,23))))
def icewreck2(f): # 극지 잔해: 갈라진 얼음덩이가 산산이 터지고, 박혀 있던 철골이 넘어가 얼음을 짓이긴다. 바닥에 서리 가시가 선다
    F0,F1=10.0,11.2
    if f<F0: return s6.icewreck(f)
    ic=m_liquid('#3a5a68','#8fb8c6','#eef8fb',.12,'#9fd0e0',.12,2.4); inn=m_liquid('#5a8494','#b4d6e0','#ffffff',.2,'#c8eaf4',.25,4); O=made(s6.icewreck,f if f<F1 else F1); E=empt(O); bm=[o for o in E if named([o],'Cube')][0]; bg=[o for o in E if o is not bm]; rest_(O,E)
    if f>=F1: throw(cut(bg,34,3,inn,c=(0,0,.55),near=.15,jag=.13),T(f,F1),6,c=(0,.10,.10),out=.86,up=(.6,4.2),spin=6,g=18,slide=.18,shrink=1-.22*ramp(f,F1,14)-.45*ramp(f,16,22))
    bpy.context.view_layer.update(); p=piv([bm],(-.02,.0,.08)); an=.10*math.sin(f*3.0)*ramp(f,11,11.6)*(1-ramp(f,12,13))+fallen(f,12.0,14.4,2.0,.92,.10); turn(p,-.62,an,(-.12,-.02,.08+.10*ramp(f,12,14.4)-.7*ei(ramp(f,19.5,23))))
    k=back(ramp(f,12.6,14.6),1.3)*(1-ei(ramp(f,18.5,22.5)))
    if k>.03:
        for i in range(13):
            a=i*2.399+.5; r0=.42+.52*((i*.618)%1); L=(.24+.26*((i*5)%3)/2)*k; b=Vector((math.cos(a)*r0,math.sin(a)*r0*.72-.05,0)); dr=Vector((math.cos(a)*.55,math.sin(a)*.4,1)).normalized(); q=lathe('ic',[(0,-.03),(.070*k,0),(.060*k,L*.6),(0,L)],ic,6); q.location=b; q.rotation_euler=dr.to_track_quat('Z','Y').to_euler()
            for pp in q.data.polygons: pp.use_smooth=False
def maw(tip,d,s,mat,dk,n=7): # 벌레의 입: 이빨이 둘러선 검은 구멍
    d=d.normalized(); a=d.orthogonal().normalized(); b=d.cross(a); q=prim('sph',dk,radius=.075*s,location=tip+d*.012*s,segments=16,ring_count=10)
    for i in range(n): w=i*math.tau/n; o=a*math.cos(w)+b*math.sin(w); thorn(tip+o*.070*s,d*.9+o*.55,.15*s,.022*s,mat)
def pale_(f): # 15세: 통 속의 몸을 붉은 살이 아니라 핏기 없는 회녹색으로(s6 원본은 그대로 둔다)
    m=s6.m_liquid; s6.m_liquid=lambda a,*r:m('#222b2a','#74867e','#cdd0c4',.20) if a=='#2a0c10' else m(a,*r)
    try: return s6.biotank(f)
    finally: s6.m_liquid=m
def biotank2(f): # ID 생체조: 통을 깨고 나온 살덩이가 좌우로 몸을 내리치다 힘이 빠져 널브러진다
    F0=9.8
    if f<F0: return pale_(f)
    lq=m_liquid('#0c221e','#2c5c50','#94c4b4',.06,'#3aa080',.12); fl=m_liquid('#222b2a','#74867e','#cdd0c4',.20); gs=m_plain('#9ac8bc',.05,spec=1); O=made(pale_,10.0); E=empt(O); base=[o for o in E if named([o],'rd')][0]; cap=[o for o in E if o is not base][0]; rest_(O,E); t=T(f,F0); bpy.context.view_layer.update(); base.location.z-=1.2*ei(ramp(f,19,23)); dimall(1-.8*ramp(f,12,17))
    fly(whole([cap]),t,(1.42,.30,2.5),(1.2,9.5,0),g=24,rest=.40,lay=(.15,7.9,.3),bounce=.30)
    L,a0,k1,k2=keys(f,[(F0,.72,1.57,.5,-.4),(10.8,1.22,2.20,-2.6,.6),(11.9,1.52,1.72,-3.5,1.0),(12.5,1.52,1.62,-3.3,1.2),(13.8,1.54,1.42,2.9,-.4),(14.4,1.52,1.52,3.2,-.7),(16.2,1.46,1.60,1.4,1.9),(18,1.40,1.75,2.2,1.4),(23,1.2,1.8,2.4,1.4)]); gn=1-.92*ei(ramp(f,18.5,23)); P=limb((0,0,.20),L*(.25+.75*gn),a0,k1,k2,56,y=-.16,floor=.13 if f>11 else None); n=len(P); w=[Vector((.030*math.sin(i*.55+f*1.3),.03*math.cos(i*.5+f),0))*min(1,i/8) for i in range(n)]; P=[p+q for p,q in zip(P,w)]
    R=[(.150*(1-.42*(i/(n-1)))*(1+.15*math.sin(i*1.05-f*.8)))*(1.10 if i>n-5 else 1) for i in range(n)]; q=tube('wm',P,R,fl,18); displace(q,.03,8,2); maw(P[-1],P[-1]-P[-4],1.25,m_pale(),m_plain('#120406',.2))
    k=eo(ramp(f,9.6,10.9))*(1-ei(ramp(f,12,15)))
    if k>.03: crown(lq,.50+.045*(f-10),.36*k,15,4,lean=.62,thick=.06,drops=10,dropv=.5*ramp(f,10,15),dropk=.9)
    puddle(lq,.90*eo(ramp(f,10,13.4))*(1-ei(ramp(f,18.5,23))),.04,3)
    for t0,x in ((12.0,.84),(13.9,-.80)): # 내리칠 때마다 튀는 물
        b=eo(ramp(f,t0,t0+1.2))*(1-ei(ramp(f,t0+1.4,t0+4)))
        if b>.03: at((x,-.12,0),crown,lq,.15+.05*(f-t0),.36*b,8,int(t0),lean=1.0,thick=.05,drops=6,dropv=(f-t0)*.13,dropk=1-ramp(f,t0+2.5,t0+5))
    chunks(f,F0,20,5,gs,size=(.035,.085),speed=(1.2,2.8),up=(1.4,3.8),src=.35,make=lambda p,s,m,i,rot=0,flat=1:shard(p,s,m,i,rot))
def shard(p,s,m,i,rot=0.0): # 유리 조각 하나
    q=obj('gl',[(0,0,s*1.2),(s*.75,0,-s*.6),(-s*.6,0,-s*.8)],[(0,1,2)],m); w=q.modifiers.new('so','SOLIDIFY'); w.thickness=.012; q.location=p; q.rotation_euler=(rot*1.1+i,rot*.8,i*1.7); return q
def gavel2(f): # 기계재판: 망치가 다시 치켜들렸다 더 세게 내리쳐, 받침이 두 쪽 나고 망치 머리가 자루에서 떨어져 부서진다
    F0,F1=10.0,13.0
    if f<F0: return s6.gavel(f)
    inn=m_steel('#22242a','#6a6e78','#d8dce6',rust=0,rough=.4); st=m_stone('#0a0b0e','#2a2b31','#62646c'); O=made(s6.gavel,10.0); g=[o for o in O if named([o],'hd')][0]; bs=[o for o in O if o is not g][0]; an=keys(f,[(F0,0),(10.6,.17),(11.0,.13),(12.2,.92),(12.5,.92),(F1,-.13),(23,-.13)])[0]; g.rotation_euler.y=an; g.location.z+=-.05*ramp(f,12.5,F1); dimall(1+.4*ramp(f,12.4,F1) if f<F1+.6 else max(.05,1.3-1.3*ramp(f,F1+.6,16.5))); bpy.context.view_layer.update()
    if f>=F1:
        t=T(f,F1); hn=named([g],'hn')+[o for o in named([g],'Sphere')]; H=whole(hn); P=cut([g],14,6,inn,c=(-.30,0,.3),near=.6,jag=.12); throw(P,t,5,c=(-.30,.12,.15),out=1.2,up=(.2,3.0),spin=8,g=18,shrink=1-ramp(f,20.5,23)); fly(H,t,(.20,-.22,2.0),(1.0,5.0,1.2),g=19,rest=.09,lay=(.1,.12,.5),bounce=.34)
        A,B=halves([bs],(-.30,0,.12),(1,.15,.25),st)
        for s,(e,ce,sz) in ((1,A),(-1,B)): q=eo(ramp(f,F1,F1+2.4),2.2); e.location=ce+Vector((s*.24*q,0,.10*math.sin(math.pi*ramp(f,F1,F1+1.8))-.4*ei(ramp(f,19,23)))); e.rotation_euler=(0,s*.42*q-s*.08*math.sin(math.pi*ramp(f,F1+2.4,F1+4)),0)
    for t0,n in ((9.8,8),(F1,18)): at((-.30,0,0),chunks,f,t0,n,int(t0),st,size=(.03,.10),speed=(1.2,2.8),up=(1.8,4.2),src=.35,life=9)
OBJ=dict(goldport2=goldport2,compass2=compass2,silvernail2=silvernail2,mimicblade2=mimicblade2,sedan2=sedan2,roomkey2=roomkey2,linkring2=linkring2,chipaltar2=chipaltar2,trimask2=trimask2,icewreck2=icewreck2,biotank2=biotank2,gavel2=gavel2)
