# R1647 스토리 보스 그림 다시 3(1부 뒤쪽 셋 · 2부 다섯): 부딪힌 뒤 10~16칸에 부서지고 휘고 무너진다
from b2 import *
from mathutils import Quaternion
def turn(o,ax,an,loc=None,yaw=0.0,s=None): # 세운 물건을 바닥 쪽으로 ax 방향(각도)으로 an 만큼 눕힌다
    o.rotation_mode='QUATERNION'; o.rotation_quaternion=Quaternion((-math.sin(ax),math.cos(ax),0),an)@Quaternion((0,0,1),yaw)
    if loc is not None: o.location=loc
    if s is not None: o.scale=(s,s,s)
    return o
def aim(d,frm=(0,0,-1)): return Vector(frm).rotation_difference(Vector(d).normalized())
def fallen(f,a,b,p=2.0,end=1.52,bn=.10): # 넘어가 바닥에 닿고 한 번 되튄다
    u=ramp(f,a,b); q=end*ei(u,p); w=ramp(f,b,b+1.8); return q-bn*math.sin(math.pi*w)*(u>=1)
def mirror2(f): # 질투: 솟은 거울이 산산이 깨져 허공에 떴다가, 조각마다 안쪽으로 날을 돌려 한꺼번에 내리꽂힌다
    F0=10.6
    if f<F0: return s3.mirror(f)
    inn=m_plain('#9ff0dc',.15,emit='#5fd0b4',es=.5); P=cut(made(s3.mirror,11.0),24,4,inn,c=(0,-.1,.8),near=.3,jag=.10); r=random.Random(5)
    for i,(e,ce,sz) in enumerate(P):
        a=2.399*i+.3; R=.70+.34*r.random(); H=.70+1.05*((i*.618)%1); hang=Vector((math.cos(a)*R,math.sin(a)*R*.6-.05,H)); u=eo(ramp(f,F0,13.0+.5*r.random()),2.3); p=ce.lerp(hang,u); wb=.05*math.sin(f*1.9+i)*u; p.z+=.22*math.sin(math.pi*u); rr=.34+.66*((i*.618+.2)%1); tg=Vector((math.cos(a)*rr,math.sin(a)*rr*.72-.02,max(sz)*.34)); dl=.12*(i%5); d=ei(ramp(f,13.7+dl,15.4+dl),2.4); q0=Quaternion((r.uniform(-1,1),r.uniform(-1,1),r.uniform(-1,1)),2.4*u); L_=sorted(range(3),key=lambda k:-sz[k])[0]; ex=Vector([1.0 if k==L_ else 0 for k in range(3)]); q1=aim(Vector((-math.cos(a)*(.25+.5*rr),-math.sin(a)*(.2+.4*rr),-1)),ex); m=ramp(f,12.0,13.7); m=m*m*(3-2*m); e.rotation_mode='QUATERNION'; e.rotation_quaternion=q0.slerp(q1,m); p=p.lerp(tg,d); s=1-.92*ei(ramp(f,16.2+.3*(i%5),20.5+.3*(i%5)),1.6); e.location=p+Vector((wb*(1-d),0,wb*(1-d)))-Vector((0,0,.5*ei(ramp(f,18.5+.3*(i%4),22.5)))); e.scale=(s,s,s)
def ptxc(P,th): # 단면 P(반지름,높이)를 th 만큼 기울였을 때 바닥에 닿게 하는 중심 높이
    return max(r*abs(math.sin(th))-z*math.cos(th) for r,z in P)
def pot2(f): # 탐식의 폐기주방: 무쇠솥이 떨어져 한 번 튀고, 앞으로 고꾸라지며 왈칵 쏟고, 엎어져 바닥을 덮친다
    F0=9.9
    if f<F0: return s3.pot(f)
    ir=m_steel('#0d0c0c','#2e2a28','#7a7068',rust=.6,rough=.5); ac=m_liquid('#22280a','#76902a','#d8e85a',.07,emit='#b8d83a',es=.35); bo=m_pale('#5a5140','#b8ab8c','#eee4c8',.5); fall=ei(ramp(f,18.5,23)); PF=[(.0,.02),(.30,.03),(.50,.14),(.60,.36),(.58,.60),(.50,.72),(.56,.78),(.60,.80),(.60,.86),(.54,.86),(.47,.74),(.53,.58),(.55,.36),(.45,.18),(.28,.08),(.0,.07)]; C=.42
    th=keys(f,[(9.9,.0),(11.0,.25),(12.6,1.65),(13.9,3.14),(23,3.14)])[0]; wob=.16*math.sin((f-13.9)*2.4)*math.exp(-(f-13.9)*.55)*(f>=13.9); th+=wob; x=keys(f,[(9.9,0),(11.0,-.06),(12.6,.20),(13.9,.44),(23,.44)])[0]-.20*ramp(f,10,14); hop=.20*math.sin(math.pi*ramp(f,9.9,11.3))+.16*math.sin(math.pi*ramp(f,12.4,13.9)); z=ptxc([(r,h-C) for r,h in PF],th)+hop
    o=[lathe('pot',PF,ir,44)]
    for s in (-1,1): o.append(tube('hd',spline([(0,s*.57,.62),(0,s*.76,.66),(0,s*.78,.50),(0,s*.60,.44)],14),.036,ir,10))
    for i in range(3): a=2.1*i+.6; o.append(tube('ft',[(math.cos(a)*.36,math.sin(a)*.36,.10),(math.cos(a)*.42,math.sin(a)*.42,-.10)],[.07,.045],ir,10))
    if th<1.0: q=prim('cyl',ac,vertices=36,radius=.50,depth=.02,location=(0,0,.70)); o.append(q)
    p=piv(o,(0,0,C)); put(p,(x,.02,z-.95*fall),(.10*(1-ramp(f,10,13)),th,0))
    n=ramp(f,10.6,12.0)*(1-ramp(f,13.0,14.0)) # 입에서 쏟아지는 줄기
    if n>.03:
        up=Vector((math.sin(th),0,math.cos(th))); m=Vector((x,.02,z))+up*.40; e=Vector((x+.62+.35*ramp(f,11,13.5),-.12,.05)); mid=m+up*.34+Vector((.10,-.03,.16)); S=spline([m-up*.25,m+up*.10,mid,(e+mid)*.5+Vector((.10,0,.12)),e],40); q=tube('pr',S,[(.30-.10*(i/39)+.05*math.sin(i*.7+f*2))*n for i in range(40)],ac,22,shape=lambda u,a:1+.10*math.sin(a*3+u*9+f)); displace(q,.05,4,f*.3)
    g=eo(ramp(f,11.2,16)); X=.30
    if g>.02: puddle(ac,(.22+.84*g)*(1-.6*ramp(f,18.5,23)),.07,3,wob=.28).location=(X,-.06,0)
    b=eo(ramp(f,11.4,12.6),2)*(1-ei(ramp(f,12.8,14.2)))
    if b>.04:
        for q in crown(ac,.20+.05*(f-11.4),.66*b,13,12,lean=.5,thick=.07,drops=9,dropv=(f-11.4)*.13,dropk=.95): q.location=(q.location[0]+.72,q.location[1]-.12,q.location[2])
    b=eo(ramp(f,13.6,15.0),2.2)*(1-ei(ramp(f,16.0,20.5)))
    if b>.04:
        for q in crown(ac,.60+.048*(f-13.6),.84*b,21,6,lean=.44,thick=.08,drops=16,dropv=(f-13.6)*.13,dropk=1.0*(1-ramp(f,16,20))): q.location=(q.location[0]+x,q.location[1],q.location[2])
    t=T(f,10.7) # 국자와 뼈다귀, 깡통
    if t>0:
        def bone(l,r): return [tube('bn',[(0,0,-l),(0,0,0),(0,0,l)],[r*1.05,r*.8,r*1.05],bo,12)]+[prim('sph',bo,radius=r*1.45,location=(sx*r*.95,0,sz*l*1.05),segments=14,ring_count=10) for sx in (-1,1) for sz in (-1,1)]
        k=1-ramp(f,20,23)
        L=[([tube('ld',spline([(0,0,.62),(.03,0,.30),(0,0,0),(-.02,0,-.14)],20),.030,ir,10),prim('sph',ir,radius=.150,location=(-.03,-.02,-.24),segments=20,ring_count=12)],(.25,-.1,1.15),(.62,-.5,3.6),(.6,7.5,0),(1.45,1.35,.4)),(bone(.20,.055),(.10,-.1,1.1),(-1.35,-.25,3.0),(1,-6.5,.6),(1.5,1.1,.3)),(bone(.16,.05),(.30,-.1,1.0),(1.15,.35,3.3),(-2,5,1),(1.5,-.9,.2)),([lathe('cn',[(.0,-.13),(.105,-.13),(.105,.13),(.09,.13),(.09,-.10),(.0,-.10)],m_steel('#22201c','#7a7468','#d0c8b4',rust=.4),22)],(0,-.1,1.0),(-.75,-.45,3.8),(3,-5,0),(1.5,.3,.9))]
        for ob,at_,v,w,ly in L: g_=group(ob,at_); fly(whole([g_]),t,v,w,g=13,rest=.09,lay=ly)
def spear(h,s,ir,go,em): # 첨탑 창 한 자루(밑동이 원점)
    o=[lathe('sf',[(.13*s,-.3),(.12*s,.10),(.085*s,.16),(.080*s,h-.86*s),(.11*s,h-.82*s),(.11*s,h-.76*s),(.07*s,h-.70*s),(.07*s,h-.60*s)],ir,8)]
    for p in o[0].data.polygons: p.use_smooth=False
    q=extr('tip',[(0,0),(-.10*s,.05*s),(-.215*s,.26*s),(-.10*s,.40*s),(0,.86*s),(.10*s,.40*s),(.215*s,.26*s),(.10*s,.05*s)],.085*s,ir,bev=.022); q.location=(0,0,h-.80*s); o.append(q); q=extr('in',[(0,.12*s),(-.075*s,.27*s),(0,.62*s),(.075*s,.27*s)],.10*s,em,bev=0); q.location=(0,0,h-.80*s); o.append(q)
    for k in (-1,1): o.append(tube('cu',spline([(0,0,h-.86*s),(k*.20*s,0,h-.90*s),(k*.33*s,0,h-.70*s),(k*.25*s,0,h-.56*s),(k*.19*s,0,h-.64*s)],18),[.044*s*(1-.55*j/17) for j in range(18)],go,8))
    for zz in (h-.92*s,.42*h,.20*h): o.append(lathe('rg',[(.07*s,-.035),(.125*s,-.03),(.140*s,.0),(.125*s,.03),(.07*s,.035)],go,20,at=(0,0,zz)))
    return o
def spears2(f): # 성당: 첨탑 같은 쇠 창 셋이 솟고, 이어 바깥으로 벌어진 창 다섯이 둘러 솟은 뒤, 밑동부터 꺾여 사방으로 쓰러진다
    ir=m_steel('#0e1014','#3c414a','#a8b0ba',rust=.22,rough=.30); go=m_gold('#2a1a0a','#8a6a2c','#f2d68a',.3); em=m_emit('#e8b45a',2.4*ramp(f,8,10)*(1-ramp(f,13.5,17))+.08,'#4a3410'); so=m_stone('#0f0e10','#2c2a28','#5a544c'); sink=ei(ramp(f,19,23))
    S=[(0,.0,2.02,.0,1.0,.5,7.6,14.8,1.95),(-.54,-.05,1.52,.17,.84,1.3,8.2,14.0,2.55),(.56,-.02,1.62,.18,.86,1.0,7.9,14.3,.75)] # 자리 x,y,키,기울기,굵기,나오는 칸,솟는 칸,꺾이는 칸,눕는 쪽
    S+=[(math.cos(a)*.46,math.sin(a)*.36-.04,h_,.52,.72,10.2+.2*i,10.5+.24*i,13.5+.25*i,a) for i,(a,h_) in enumerate(((3.55,1.02),(5.90,1.05),(4.70,.80),(.45,1.0),(2.70,1.0)))]
    for i,(x,y,h,ti,s,t0,t1,tb,ax) in enumerate(S):
        g=(.34*eo(ramp(f,t0,7.4),1.7)+.66*eo(ramp(f,t1,t1+2.2),3)) if i<3 else eo(ramp(f,t1,t1+1.7),3)
        if g<.04: continue
        o=group(spear(h,s,ir,go,em)); q=.03*math.sin(f*2.8+i)*math.exp(-max(0,f-t1-2)*.5)*(f>=t1+2); an=ti+q+((1.50 if i!=5 else 1.0)-ti)*ei(ramp(f,tb,tb+2.9),2.1)-.10*math.sin(math.pi*ramp(f,tb+2.9,tb+4.4)); turn(o,ax,an,(x,y,-(h+.05)*(1-g)+.10*ramp(f,tb,tb+2.9)-.5*sink),yaw=.12*i)
        for j in range(5): a=j*1.257+i; k=eo(ramp(f,t1-1.4,t1+2)); rock((x+math.cos(a)*.20*s,y+math.sin(a)*.17*s,.02+.05*k+.10*math.sin(math.pi*ramp(f,tb,tb+2))),.115*s*k*(1-sink)+.001,so,i*5+j,rot=k+ramp(f,tb,tb+2),flat=.6)
    chunks(f,9.2,10,13,so,size=(.05,.11),speed=(1.1,2.3),up=(2.2,4.4),src=.6); chunks(f,11.6,12,17,so,size=(.05,.10),speed=(1.6,3.0),up=(2.0,4.2),src=.7)
def press2(f): # 진압 대열: 가시 방패 둘이 턱처럼 닫혀 '쾅' 맞물리고, 한 번 더 짓누르다 창이 터지며 뒤로 나자빠진다
    ir=m_steel('#101416','#3f4a50','#a3b0b4',rust=.35,rough=.4); dk=m_plain('#0a0c0d',.5); ye=m_plain('#a8842a',.5); gl=m_plain('#16303a',.08,spec=.9,emit='#3a7a8a',es=.25); em=m_emit('#ff5a3a',3.0*(ramp(f,9.2,10)*(1-ramp(f,11.0,12))+ramp(f,12,12.6)*(1-ramp(f,13.2,15)))+.04,'#3a0c08'); so=m_stone('#101213','#33383a','#6f7678'); H=1.34; hv=eo(ramp(f,.5,5.5),2); fx=lambda K:keys(f,K)[0]; X=fx([(5,.90),(7.4,.96),(10,.27),(11.2,.40),(12.4,.20),(15,.14),(23,.14)]); ps=fx([(5,.42),(7.4,.34),(10,1.02),(11.2,.90),(12.4,1.10),(15,.80),(23,.80)]); sink=ei(ramp(f,19,23))
    for s in (-1,1):
        o=[]; n=14; V=[];Fc=[]; W=.50
        for i in range(n+1):
            a=(i/n-.5)*1.9
            for z in (0,.10,H-.14,H): w=W*(1-(.10 if z in (0,H) else 0)); V.append((math.sin(a)*w,.22-.22*math.cos(a),z))
        for i in range(n):
            for j in range(3): Fc.append((i*4+j,(i+1)*4+j,(i+1)*4+j+1,i*4+j+1))
        b=obj('sh',V,Fc,ir); q=b.modifiers.new('so','SOLIDIFY'); q.thickness=.07; o.append(b); o.append(cube(dk,(.62,.07,.27),(0,.02,H*.77),bev=.03))
        for z,m in ((.36,ye),(.50,dk),(.64,ye)): o.append(cube(m,(.70,.06,.075),(0,.018,z),bev=.012))
        for k in range(4):
            for z in (.20,.84): o.append(thorn((-.30+.2*k,.03,z),(0,-1,0),.20,.042,ir))
        glass=f<12.5
        if glass: o.append(cube(gl,(.54,.08,.19),(0,.008,H*.77),bev=.02))
        g=group(o); yaw=-s*ps; bk=math.atan2(math.cos(yaw),-math.sin(yaw)) # 얼굴 반대쪽
        fa=fallen(f,12.5+.2*(s>0),15.6+.2*(s>0),2.0,1.50,.10); jt=.05*s*math.sin(f*2.7)*math.exp(-max(0,f-10)*.6)*(f>=10)*(f<12.5); turn(g,bk,fa+abs(jt)+.10*ramp(f,5,7.4)*(1-ramp(f,8.5,10)),(s*X,.0,-1.7*(1-hv)+.05-.5*sink),yaw=yaw)
        if not glass:
            q=cube(gl,(.54,.08,.19),(0,.008,H*.77),bev=.02); g2=turn(group([q]),bk,0,(s*X,0,.05),yaw=yaw); throw(cut([g2],9,3+s,gl,jag=.2),T(f,12.5),5+s,c=(s*.5,.35,1.0),out=1.5,up=(.8,3.2),spin=9,g=13,shrink=1-ramp(f,19,22))
    for t0 in (9.2,12.0):
        if t0<=f<=t0+4.6:
            for i in range(6): a=i*1.047+t0; l=(.46 if t0<10 else .66)*eo(ramp(f,t0,t0+2.4)); tube('sp',[(math.cos(a)*l*.25,-.26,.82+math.sin(a)*l*.3),(math.cos(a)*l,-.34,.82+math.sin(a)*l*1.1)],[.034*(1-ramp(f,t0+1.4,t0+4.6))+.002,.002],em,6)
    chunks(f,15.4,10,5,so,size=(.04,.09),speed=(1.4,2.8),up=(1.4,3.0),src=1.0,life=7)
def dogtag2(f): # 호출부호 검열: 검은 쇠막대가 인식표를 찍어 두 동강 내고, 이름이 적힌 윗동이 튀어 오르며 구슬 줄이 흩어진다
    F0=10.4
    if f<F0: return s4.dogtag(f)
    inn=m_plain('#ff7a4a',.4,emit='#ff5030',es=3.0*(1-ramp(f,11.5,15))); O=made(s4.dogtag,F0); R=[o for o in O if o.type=='EMPTY']; tg_,bar=R[0],R[1]; ch=list(tg_.children); tg=[c for c in ch if c.type=='EMPTY']; bd=[c for c in ch if c.type=='MESH']; bpy.context.view_layer.update(); bp=[c.matrix_world.translation.copy() for c in bd]; t=T(f,F0); dimall(1-ramp(f,12,16)); r=random.Random(3); st=m_steel('#2a2f31','#7f8a8c','#dfe8e6',rust=.15,rough=.28)
    H=[halves([c],(0,0,.90),(-.15,0,1),inn) for c in tg]; up=[((1.15,.10,2.0),(1.5,8.5,.5),(1.35,2.9,.2)),((-1.25,-.35,1.7),(1.2,-8.0,-.4),(1.40,-2.7,.3))]; lo=[((.42,.10,.9),(.2,1.5,.1),(-1.35,.5,.2)),((-.38,-.22,.7),(.25,-1.3,-.1),(-1.38,-.4,-.2))]
    for i,(a,b) in enumerate(H): fly(a,t,*up[i][:2],g=13,rest=.07,lay=up[i][2]); fly(b,t,*lo[i][:2],g=12,rest=.10,lay=lo[i][2])
    kill(bd); k=1-ramp(f,19,22.5)
    for i,p in enumerate(bp):
        v=Vector((r.uniform(-1.5,1.5)+(p.x)*1.4,r.uniform(-.7,.5),r.uniform(1.0,3.6))); z0=p.z; tl=(v.z+math.sqrt(v.z**2+2*22*(z0-.035)))/22; q=min(t,tl); w=max(0,t-tl); z=z0+v.z*q-.5*22*q*q+abs(math.sin(min(math.pi,w*16)))*.14*(w*16<math.pi); x=p.x+v.x*(q+.25*(1-math.exp(-w*5))); y=p.y+v.y*(q+.25*(1-math.exp(-w*5)))
        if k>.05: prim('sph',st,radius=.034*k,location=(x,y,max(.035,z)),segments=12,ring_count=8)
    fly(whole([bar]),t,(0,-.25,-1.6),(.0,1.0,.15),g=15,rest=.14,lay=(0,.0,.10),bounce=.34); chunks(f,12.3,10,4,m_stone('#101213','#33383a','#6f7678'),size=(.04,.10),speed=(1.4,2.8),up=(1.6,3.4),src=.6)
def cables2(f): # 중앙이주 코어: 굵은 전선 촉수 다섯이 솟아 내리치고, 전류를 뿜으며 되감겼다가, 힘이 빠져 코어로 끌려 들어간다
    ca=m_plain('#0c1113',.38,spec=.6); ir=m_steel('#14191b','#4a5458','#a8b4b4',rust=.2); hot=ramp(f,6,10)*(1-ramp(f,13.5,17)); em=m_emit('#48e0c0',3.4*hot+.12,'#0a3a34'); S=[(-1,1.50,0,.10),(1,1.56,.35,-.04),(-1,1.04,.8,-.42),(1,1.10,1.1,-.46),(1,1.34,.2,.30)]
    for i,(s,L,dl,y) in enumerate(S):
        z=f-dl*.55; z2=z-(0,1.0,.5,-.3,.4)[i]*ramp(f,10.6,11.6); a0,k1,k2=keys(z2,[(1.5,1.62,-.5,0),(6.5,1.40,-1.1,.25),(8.0,1.86,-.75,.1),(9.8,1.42,-3.05,.55),(10.6,1.46,-3.0,.55),(12.2,(1.95,1.25,1.7,2.1,1.9)[i],(-.4,1.5,-1.2,.3,.9)[i],(-1.7,-3.4,-2.0,-1.9,-2.2)[i]),(13.4,(1.6,1.75,2.0,1.6,1.35)[i],(.9,-.6,.6,-1.4,-.5)[i],(-3.0,-1.6,-2.6,-1.4,-1.8)[i]),(15.4,1.25,-2.75,.40),(23,1.1,-2.6,.40)]); w=.10*math.sin(f*1.1+i*2)*(1-ramp(f,7,9))+.16*math.sin(f*2.2+i)*ramp(f,10.6,12)*(1-ramp(f,13.5,15)); k2+=w; l=L*eo(ramp(f,1.0+dl,7.0+dl*.3),2)*(1-.93*ei(ramp(f,15.6+.25*i,19.6+.25*i),1.7))
        if l<.12: continue
        P=[Vector((p.x*s,p.y+y*min(1,j/24),max(p.z,.05) if j>10 else p.z)) for j,p in enumerate(limb((.10,.0,-.10),l,a0+(.12 if i==4 else 0),k1,k2,54))]; rr=.088 if i<2 or i==4 else .064; tube('cb',P,[rr*(1-.25*k/54) for k in range(55)],ca,14,shape=lambda uu,a:1+.09*(math.sin(uu*120)>0))
        for k in (14,30,44): q=prim('sph',ir,radius=rr*1.35,location=P[k],segments=14,ring_count=10); q.scale=(1,1,.6)
        a,b=P[-4],P[-1]; dd=(b-a).normalized(); tube('pl',[b-dd*.02,b+dd*.12],[rr*1.4,rr*1.1],ir,12); prim('sph',em,radius=rr*.95,location=b+dd*.13,segments=12,ring_count=8)
        for sg in (-1,1): n_=Vector((-dd.z,0,dd.x))*sg*rr*.6; tube('pn',[b+dd*.12+n_,b+dd*.27+n_],[.018,.012],ir,6)
        for sg in range(3): # 줄을 따라 흐르는 전류 마디
            u=((f*.13+sg*.33+i*.17)%1); j=int(u*54)
            if hot>.15: q=prim('sph',em,radius=rr*1.12,location=P[j],segments=12,ring_count=8); q.scale=(1,1,.55)
    pu=1+.16*math.exp(-abs(f-12.6)*.8)-.10*ramp(f,14,18); g=eo(ramp(f,0,4))*(1-ei(ramp(f,19.6,23)))*pu+.001; q=prim('sph',ir,radius=.27*g,location=(0,0,.03),segments=26,ring_count=16); q.scale=(1.3,1.1,.75); prim('sph',em,radius=.115*g,location=(0,-.27*g,.10),segments=16,ring_count=10); q=prim('tor',ir,major_radius=.150*g,minor_radius=.030*g,location=(0,-.255*g,.10)); q.rotation_euler=(math.pi/2-.2,0,0)
    if f>=9.8:
        so=m_stone('#101213','#33383a','#6f7678')
        for s in (-1,1): at((s*1.02,-.05,0),chunks,f,9.9,7,5+s,so,size=(.04,.09),speed=(.9,1.9),up=(2.0,4.0),src=.3,life=8)
def club2(f): # 고블린 추장: 가시 박힌 통나무 곤봉이 땅을 찍고, 다시 치켜들어 더 세게 내리치다 머리통이 쪼개져 튄다
    so=m_soil('#100c08','#3a2c20','#6a5440'); wo=m_pale('#4a3420','#a07a4c','#e0be88',.7); F1=14.0
    if f<11.0: ff=f
    elif f<12.6: ff=10-1.75*eo(ramp(f,11.0,12.6),1.8)
    elif f<F1: ff=8.25+1.75*ramp(f,12.6,F1)
    else: ff=10.0
    O=made(s4.club,ff); g=[o for o in O if o.type=='EMPTY']; kill([o for o in O if o not in g]); sh=.05*math.sin(f*2.6)*math.exp(-max(0,f-10)*.8)*(10<=f<11)
    for o in g: o.location.x-=.16
    if f>=F1: P=cut(g,15,6,wo,c=(.30,0,.25),near=.75,jag=.12); throw(P,T(f,F1),4,c=(.05,.1,.02),out=1.15,up=(.8,3.6),spin=6,g=12,shrink=1-ramp(f,20.5,23),delay=lambda c:.0 if c.x>-.25 else .03)
    for t0,n,R0,amp in ((9.6,7,.36,.13),(13.8,10,.62,.20)): # 두 번 들리는 땅
        k=back(ramp(f,t0,t0+1.8),1.2)*(1-ei(ramp(f,18.5,23)))
        if k>.02:
            for i in range(n): a=i*6.283/n+t0; R=R0*(.8+.35*k)+.10*(i%2); q=rock((.26+math.cos(a)*R,math.sin(a)*R*.72,.02+amp*k*(1-.55*ramp(f,t0+1.8,t0+5))),(.11+.05*(i%3))*k+.001,so,i+int(t0),rot=k*.8,flat=.7)
    at((.26,0,0),chunks,f,9.6,10,7,so,size=(.05,.11),speed=(1.0,2.2),up=(2.4,4.4),src=.4,life=8); at((.26,0,0),chunks,f,13.9,18,9,so,size=(.05,.14),speed=(1.4,2.9),up=(2.6,5.2),src=.5)
def sixblades2(f): # 여섯 형상: 검은 날개를 단 대검이 내리꽂히면 날개가 깃으로 터져 흩날리고, 칼날이 빛줄기를 따라 두 쪽으로 갈라져 쓰러진다
    F0=10.4
    if f<F0: return s4.sixblades(f)
    fe=m_chitin('#030306','#0d0e16','#343a52',.38); em=m_emit('#8fb0ff',5.0*ramp(f,10.4,12.4)*(1-ramp(f,13.5,17))+.4,'#141c3a'); so=m_stone('#0c0d10','#2b2b2f','#57554f'); O=made(s4.sixblades,F0); g=[o for o in O if o.type=='EMPTY']; kill([o for o in O if o not in g]); W=named(g,'w0','w1','w2','w3','w4'); t=T(f,F0); r=random.Random(7); bpy.context.view_layer.update()
    def drift(p,i,t): # 깃: 확 튀었다가 흔들리며 내려앉는다
        e,ce,sz=p; sg=1 if ce.x>0 else -1; vx=sg*r.uniform(.5,1.9)+r.uniform(-.3,.3); vz=r.uniform(.2,2.4); vy=r.uniform(-.9,.5); d=(1-math.exp(-3.2*t))/3.2; z=ce.z+vz*d-3.6*max(0,t-.06)**1.45; sw=.10*math.sin(t*15+i); z=max(.05,z); e.location=(ce.x+vx*d+sw,ce.y+vy*d,z); fl=min(1,max(0,(.35-z)/.3)); e.rotation_euler=(1.35*fl+t*r.uniform(-4,4)*(1-fl),t*r.uniform(-7,7)*(1-.8*fl)+sw*2,t*r.uniform(-3,3)); k=1-ramp(f,19+.3*(i%4),22.5); e.scale=(k,k,k)
    for i,p in enumerate([whole([w]) for w in W]): drift(p,i,t)
    for i in range(12): # 잔깃
        l=r.uniform(.16,.30); q=extr('fs',[(0,-l*.10),(l*.5,-l*.16),(l,0),(l*.5,l*.13),(0,l*.08)],.012,fe,bev=0); q.location=(r.uniform(-.25,.25),r.uniform(-.1,.1),1.0+r.uniform(-.2,.3)); drift(whole([q]),i+20,t)
    hl=whole(named(g,'gd','hn')+[o for o in named(g,'Sphere')]); F1=12.4; t1=T(f,F1); fly(hl,t1,(.45,-.3,2.2),(1.0,-9.0,.3),g=13,rest=.10,lay=(1.35,-1.2,.2))
    bl=named(g,'bl'); kill(named(g,'fu')); bpy.context.view_layer.update(); mw=bl[0].matrix_world.copy(); c0=mw@Vector((0,0,.4)); nx=(mw.to_3x3()@Vector((1,0,0))).normalized(); a_,b_=halves(bl,c0,nx,em); foot=Vector((c0.x,c0.y,.02))
    for sg,(e,ce,sz) in ((1,a_),(-1,b_)):
        an=sg*(.05*ramp(f,10.4,12.4)+1.36*ei(ramp(f,F1,15.4+.3*(sg>0)),2.0)-.08*math.sin(math.pi*ramp(f,15.6,17.2))); R=Quaternion((0,1,0),an); v=ce-foot; e.rotation_mode='QUATERNION'; e.rotation_quaternion=R; e.location=foot+R@v+Vector((sg*.05*ramp(f,10.4,12.4)+sg*.10*ramp(f,F1,15),-.10*ramp(f,F1,15)*sg,.05*ramp(f,F1,15)-.45*ei(ramp(f,19,23))))
    if f<16.5: # 갈라진 틈에서 새는 빛
        k=ramp(f,10.4,12.6)*(1-ramp(f,13.2,16.4)); q=extr('lt',[(-.05*k,.0),(-.10*k,.45),(0,1.15*k+.1),(.10*k,.45),(.05*k,.0)],.03,em,bev=0); q.location=(foot.x,foot.y+.02,.0); q.rotation_euler=(0,.20,0)
    k=eo(ramp(f,9.4,12))*(1-ei(ramp(f,18,23)))
    for i in range(9): a=i*.698+.2; R_=.30+.14*(i%2); h=.12*math.sin(math.pi*ramp(f,12.4,14.6)); rock((math.cos(a)*R_*(.8+.5*k),math.sin(a)*R_*.8,.02+.10*k+h),.13*k+.001,so,i+3,rot=k*.6+h*4,flat=.8)
    chunks(f,9.5,12,11,so,size=(.04,.11),speed=(1.0,2.2),up=(2.4,4.6),src=.4); chunks(f,15.2,8,12,so,size=(.04,.09),speed=(1.6,3.0),up=(1.4,3.0),src=.8,life=7)
OBJ=dict(mirror2=mirror2,pot2=pot2,spears2=spears2,press2=press2,dogtag2=dogtag2,cables2=cables2,club2=club2,sixblades2=sixblades2)
