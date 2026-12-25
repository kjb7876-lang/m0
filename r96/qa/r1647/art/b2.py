# R1647 스토리 보스 그림 다시 2(1부 여덟): 부딪힌 뒤 10~16칸에 부서지고 휘고 무너진다
from brk import *
from s2 import lathe
from s3 import piv
from s4 import cube
from s5 import node,quake
from s9 import grid,solidify
import s1,s2,s3,s4,s5,s6,s7
def roots_(b): return [o for o in bpy.data.objects if o.name not in b and o.parent is None]
def at(loc,fn,*a,**k): # fn 이 만든 것들을 loc 로 옮겨 놓는다
    b=set(o.name for o in bpy.data.objects); fn(*a,**k); return group(roots_(b),loc)
def named(objs,*pre): # 뿌리 물건들의 자손 가운데 이름이 pre 로 시작하는 것
    out=[]
    def w(o):
        if o.name.split('.')[0] in pre: out.append(o)
        for c in o.children: w(c)
    for o in objs: w(o)
    return out
def rootof(o):
    while o.parent: o=o.parent
    return o
def kill(objs):
    def w(o):
        for c in list(o.children): w(c)
        bpy.data.objects.remove(o,do_unlink=True)
    for o in objs: w(o)
def lift0(objs,z=.012): # 바닥에 박힌 만큼 들어 올린다
    bpy.context.view_layer.update()
    for r in objs:
        lo=9
        def w(o):
            nonlocal lo
            if o.type=='MESH':
                for c in o.bound_box: lo=min(lo,(o.matrix_world@Vector(c)).z)
            for c in o.children: w(c)
        w(r)
        if lo<z: r.location.z+=z-lo
def keys(f,K): # [(칸,값…)] 사이를 부드럽게 잇는다
    if f<=K[0][0]: return K[0][1:]
    for a,b in zip(K,K[1:]):
        if f<=b[0]: u=(f-a[0])/(b[0]-a[0]); u=u*u*(3-2*u) if len(a)==len(b) else u; return tuple(x+(y-x)*u for x,y in zip(a[1:],b[1:]))
    return K[-1][1:]
def limb(base,L,a0,k1,k2=0,n=60,y=0.0,floor=None): # 각이 길이를 따라 바뀌는 줄기(촉수·채찍)
    P=[Vector(base)]; d=L/n
    for i in range(n):
        u=(i+.5)/n; a=a0+k1*u+k2*u*u; p=P[-1]+Vector((math.cos(a)*d,y*d*math.sin(math.pi*u),math.sin(a)*d))
        if floor is not None and i>8: p.z=max(p.z,floor*(1-.6*u))
        P.append(p)
    return P
def side(P,i,s=1.0): t=(P[min(i+1,len(P)-1)]-P[max(i-1,0)]).normalized(); return Vector((-t.z*s,0,t.x*s)),t
def root2(f): # 뿌리의 문지기: 검은 뿌리가 땅을 뚫고 솟았다가 채찍처럼 휘어 바닥을 내리치고, 말려들어 땅속으로 돌아간다
    b=m_root(hi='#6d584c',tip='#9a8070'); so=m_soil(); hot=ramp(f,7,10.2)*(1-ramp(f,14.5,18.5)); sap=m_emit('#d12835',.4+5.0*hot,'#3a0a0c')
    a0,k1,k2,sink=keys(f,[(7.5,1.95,-1.3,.0,0),(10.2,1.90,-1.22,0,0),(11.4,2.30,-1.05,.25,0),(12.8,1.62,-2.95,.25,0),(13.8,1.66,-2.72,.15,0),(15.2,1.86,-3.4,-1.2,.02),(17.0,1.72,-5.2,-2.6,.22),(20,1.6,-7.0,-3.6,1.0),(23,1.5,-7.6,-4.2,1.7)])
    main=.16*eo(ramp(f,1,6),2)+.84*eo(ramp(f,7.5,10.2),3); B=(-.56,0,-.24-sink); L=2.62; P=limb(B,L,a0,k1,k2,64,y=-.10,floor=.10 if 12<f<15 else None); m=max(6,int(65*cl(main))); Q=P[:m]; R=[max(.014,.31*(1-i/(m-1))**.78*(.55+.45*main)+.008) for i in range(m)]
    o=tube('m',Q,R,b,18,shape=lambda u,a:1+.10*math.sin(a*3+u*17)+.05*math.sin(a*7-u*23)); displace(o,.030,5.0,3)
    if main>.5:
        for i,(k,s,l) in enumerate([(12,1,.34),(19,-1,.32),(27,1,.30),(35,-1,.27),(43,1,.23),(50,-1,.18)]):
            if k<m-4: n_,t=side(P,k,s); thorn(P[k],n_*.95+t*.45+Vector((0,-.25,0)),l*eo(ramp(f,8.5+i*.3,10.8+i*.3)),.055,b)
        for s in (0,1):
            S=[]
            for i in range(5,m-4): r=R[i]*.98; a=.55*math.sin(i*.23+s*2.4)+(-.5 if s else .45); n_,t=side(P,i); q=P[i]; S.append(q+n_*(math.sin(a)*r)+Vector((0,-math.cos(a)*r,0)))
            if len(S)>8: n=len(S); tube('sap',S,[.004+.024*math.sin(math.pi*i/(n-1))**.7*(.55+.45*math.sin(i*.9+s)) for i in range(n)],sap,8)
    for i,(a,l,t0) in enumerate([(2.7,.85,3),(.45,.95,4),(3.75,.62,5),(5.4,.75,4.5),(1.6,.6,6)]):
        gg=eo(ramp(f,t0,10+i*.3),2)*(1-.95*ei(ramp(f,14.5+.4*i,20))); ca,sa=math.cos(a),math.sin(a); w=.10*math.sin(f*.9+i*2)*ramp(f,10,12); grow('s%d'%i,[(ca*.1,sa*.1,-.2),(ca*.22,sa*.2,.36*l+w),(ca*.55,sa*.45,.58*l+w*1.4),(ca*.88,sa*.7,.26*l+w),(ca*1.06,sa*.8,.02)],.125,gg,b,i+5,n=40,seg=12)
    for i in range(9): a=i*.698+.3; k=eo(ramp(f,1+i%3,8)); h=.16*math.sin(math.pi*ramp(f,12.8,15.4+.2*(i%3))); rock((math.cos(a)*(.34+.18*k)-.12,math.sin(a)*(.30+.16*k),.02+.10*k+h-.22*ramp(f,18,23)),.10+.05*(i%3),so,i,rot=k*.8+h*6,flat=.7)
    chunks(f,9.2,9,4,so,size=(.05,.11),speed=(1.2,2.6),up=(2.2,4.4))
    at((1.02,-.04,0),chunks,f,12.8,15,9,so,size=(.05,.12),speed=(.9,2.0),up=(2.2,4.8),src=.35,life=9)
    if f>12.6: # 내리친 자리에 들린 흙판
        k=back(ramp(f,12.6,14.2),1.4)*(1-ei(ramp(f,18,23)))
        for i in range(6): a=i*1.05+.4; q=cube(so,(.26,.20,.07),(1.0+math.cos(a)*.30*k,-.04+math.sin(a)*.24*k,.02+.11*k),(-math.sin(a)*.9*k,math.cos(a)*.9*k,a),bev=.02); displace(q,.05,6,i)
def bog2(f): # 늪의 뿔악마 군주: 독수렁이 부풀다 터져 왕관처럼 솟고, 꺼진 자리에서 굵은 물기둥이 다시 치솟았다가 방울로 끊긴다
    mu=m_liquid('#0e0f08','#2f3512','#8d982f',.08,emit='#6f7a1c',es=.14)
    if f<10: return s1.bog(f)
    puddle(mu,(.62+.36*eo(ramp(f,10,14)))*(1-.62*ramp(f,18,23)),.07,4,wob=.24)
    b=math.sin(math.pi*.5*min(1,ramp(f,9.4,11.8)*1.02))*(1-ei(ramp(f,12.0,15.0),1.5)); lean=.42+.55*ramp(f,11,15)
    if b>.03: crown(mu,.36+.10*eo(ramp(f,9.4,12))+.030*(f-10),1.70*b,11,3,lean=lean,thick=.10,drops=10,dropv=(f-10)*.15,dropk=1.25*(1-ramp(f,14,18)))
    w=math.sin(math.pi*ramp(f,12.4,18.6)); 
    if w>.05: crown(mu,.52+.27*eo(ramp(f,12.4,18),1.6),.46*w,13,8,lean=.62,thick=.08,wob=.24)
    j=math.sin(math.pi*ramp(f,12.4,19.0)**.86) # 가운데로 모인 물이 다시 솟는 기둥
    if j>.04:
        H=1.62*j; n=.16+.05*(1-j); pts=[(.001,-.05),(.40,-.02),(.27,.10*H+.02),(.17,.30*H),(n*.80,.55*H),(n*.62,.74*H),(n*.95,.88*H),(n*1.18,.955*H),(n*.80,H+.06),(.002,H+.10)]
        o=lathe('jet',pts,mu,40); subsurf(o); displace(o,.05,3,f*.4)
        for i in range(5): u=ramp(f,13.4+.5*i,19+.3*i); z=H+.12+.95*math.sin(math.pi*u)*(.6+.1*i); r_=(.105-.012*i)*(1-ramp(f,17.5,21)); 
        for i in range(5):
            u=ramp(f,13.6+.45*i,19.4+.3*i)
            if 0<u<1: a=i*2.4; q=prim('sph',mu,segments=18,ring_count=12,radius=(.115-.013*i)*(1-.6*u**3),location=(math.cos(a)*.42*u,math.sin(a)*.26*u,1.45+(.75+.12*i)*(1-(2*u-1)**2)-1.4*u*u)); q.scale=(.9,.9,1.25)
    for i,(x,y,r0,t0) in enumerate([(-.62,.10,.17,11.5),(.58,-.16,.20,12.6),(-.34,-.34,.15,13.6),(.36,.26,.14,14.4)]): # 둘레에서 하나씩 부풀다 터지는 거품
        u=ramp(f,t0,t0+2.4); v=ramp(f,t0+2.4,t0+5)
        if 0<u<1: q=prim('sph',mu,segments=22,ring_count=14,radius=r0*u**.7+.01,location=(x,y,r0*.5*u)); 
        elif 0<v<1: at((x,y,0),crown,mu,r0*(.8+.5*v),.52*math.sin(math.pi*v),7,i+2,lean=.7,thick=.05)
def pillar2(f): # 소환진 검은기둥: 무늬가 켜지며 솟은 기둥이 비스듬히 두 번 갈라져, 윗동은 앞으로 미끄러져 떨어지고 가운데는 뒤로 넘어가 깨진다
    if f<10.6: return s2.pillar(f)
    so=m_soil('#070607','#17121a','#332a38'); inn=m_steel('#1a1424','#4a3a66','#a080d8',rust=0,rough=.35); O=made(s2.pillar,10.4); dimall(1-.88*ramp(f,12.5,17)); P=[o for o in O if o.type=='EMPTY']; rk=[o for o in O if o.type!='EMPTY']
    hot=m_emit('#c06aff',4.5*(1-ramp(f,11.4,15))+.1,'#2a1238')
    top,low=halves(P,(0,0,1.30),(.62,-.18,1),hot); mid,base=halves([low[0]],(0,0,.62),(-.56,.10,1),hot)
    def drop(p,t0,v,w,g,rest,lay,n,seed): # 날아가 떨어지고, 닿으면 깨진다
        e,ce,sz=p; t=T(f,t0); dz=ce.z-rest; tl=(v[2]+math.sqrt(v[2]**2+2*g*dz))/g
        if t<=tl: return fly(p,t,v,w,g=g,rest=rest)
        fly(p,tl,v,w,g=g,rest=rest); lx,ly=e.location.x,e.location.y; throw(cut([e],n,seed,inn,jag=.14),t-tl,seed,c=(lx,ly,.0),out=.85,up=(.5,2.3),spin=6,g=13,shrink=1-ramp(f,19.5,23))
    drop(top,10.6,(1.55,-.55,.3),(.5,5.2,.4),30,.26,None,8,3); drop(mid,11.8,(-1.35,-.35,.7),(-.4,-4.4,-.3),30,.30,None,8,5)
    e,ce,sz=base; t=T(f,13.0)
    if t>0: throw(cut([e],9,7,inn,c=(0,0,.6),near=.4,jag=.12),t,7,c=(0,.1,.1),out=.75,up=(.8,2.4),spin=4,g=12,shrink=1-ramp(f,20,23))
    chunks(f,10.6,12,8,so,size=(.05,.10),speed=(1.0,2.2),up=(2.0,4.2)); 
    for i,o in enumerate(rk): o.location.z-=.22*ramp(f,18,23)
def scalpel2(f): # 집도의: 메스가 수술포를 가르고, 공중에서 돌아 한가운데에 다시 꽂히면, 검은 실이 튀어나와 메스째 꿰매 조인다
    st=m_steel('#39444a','#a3b1b5','#f2faf9',rust=.03,rough=.20); em=m_plain('#1f0c12',.42); vd=m_plain('#060506',.9); th=m_plain('#0b090d',.45); dk=m_plain('#16070a',.6)
    cl_=M('drape'); v=coords(cl_); n=nz(cl_,v,2.2,3,.5,.2); n2=nz(cl_,v,60,2,.5); finish(cl_,cl_.ramp(n,[(.30,hx('#59685f')),(.70,hx('#aebcb0'))]),.92,n2,.18,dist=.008,spec=.06); hm=m_pale('#3f4c46','#7f9087','#c9d6cb',.9)
    ap=eo(ramp(f,.4,4.2),2)*(1-.75*ei(ramp(f,18.5,23))); cut_=eo(ramp(f,7.2,10.2),1.4); op=back(ramp(f,9.8,12.2),1.5)*(1-.86*ei(ramp(f,14.2,17.0),1.6)); L=.92; x1=-L+2*L*cut_; hit=math.exp(-max(0,f-13)*.7)*(f>=13); W,D=1.12,.66; pull=ramp(f,14.2,17.4)
    sp=lambda t:max(0,math.sin(math.pi*max(0,min(1,t)))); wv=lambda x:-.05*math.sin(x*2.2)
    def wd(x): return 0 if x>x1 else (.012+.185*max(0,op)*min(1,2.6*sp((x+L)/(2*L)))*(1+.045*math.sin(x*19)+.03*math.sin(x*41)))*(abs(x)<L)
    def F(u,q,s): # 수술포 반쪽: q=0 이 벤 자리, 1 이 바깥 끝
        x=(-W+2*W*u)*(1-.16*pull*(1-abs(2*u-1))); w=wd(x); h=w*.62; r=h*.55; zz=.030+(.050*max(0,math.sin(x*5.2+.6*s))**4+.030*max(0,math.sin(x*8.3+2+s))**6)*(.25+.75*q)+.05*hit*sp(u)*(1-q)
        g=.34; Y=D*(1+.020*math.sin(x*3+s))*(1-.10*pull)
        if q<g and h>.02: a=(1-q/g)*2.7; y=w+.02+r*1.2-r*math.sin(a)*1.0*(-1 if a>9 else 1); z=zz+r*(1-math.cos(a)); y=w+.02+r*(1.35-math.sin(a)*1.05)+ (q/g)*r*.4; return (x,s*y+wv(x),z)
        t=(q-g)/(1-g) if q>=g else 0; y0=w+.02+r*1.75 if h>.02 else (w+.004+(q/g)*.10 if q<g else .10+w); y=y0+(Y-y0)*t if q>=g else y0; return (x,s*y+wv(x),zz-.02*t-.03*max(0,t-.92)*9)
    if ap>.03:
        P=[]
        for s in (-1,1): q=grid('dr',lambda u,v,s=s:F(u,v,s),72,30,cl_); solidify(q,.020,0); P.append(q); P.append(tube('hm',[Vector(F(i/47,.985,s))+Vector((0,0,.012)) for i in range(48)],.020,hm,8)); P+=[tube('hs',[Vector(F(e_,.02+.965*i/19,s))+Vector((0,0,.012)) for i in range(20)],.018,hm,8) for e_ in (.004,.996)]
        if cut_>.02:
            n=36; V=[];Fc=[]
            for i in range(n+1): x=-L+(min(x1,L)+L)*i/n; w=wd(x)+.05; V+=[(x,-w+wv(x),.018),(x,w+wv(x),.018)]
            for i in range(n): Fc.append((2*i,2*i+2,2*i+3,2*i+1))
            P.append(obj('slit',V,Fc,vd)); P+=[tube('rl',[Vector((x,s*(wd(x)+.004)+wv(x),.040)) for x in [-L+(min(x1,L)+L)*i/40 for i in range(41)]],.011,em,6) for s in (-1,1)]
        group(P,(0,0,.0),(0,0,.16),(ap,ap,1))
        for i in range(7): # 꿰매는 실: 메스가 다시 꽂히면 차례로 튀어나와 조인다
            k=ramp(f,13.0+.22*abs(i-3),14.3+.22*abs(i-3)); x=-.66+.22*i
            if k>0: w=wd(x)+.20; h=.20+.62*(1-pull)*sp((x+L)/(2*L)); S=spline([(x-.07,-w+wv(x),.04),(x-.04,-w*.55+wv(x),h*.85),(x+.03,w*.45+wv(x),h),(x+.07,w+wv(x),.04)],22); m=max(3,int(22*k)); tube('st',S[:m],.026,th,8)
    def blade():
        o=[]; P=[(-.060,.52),(-.105,.72),(-.120,1.10),(-.105,1.66),(0,1.78),(.105,1.66),(.120,1.10),(.105,.72),(.060,.52)]; o.append(extr('hd',P,.10,st,bev=.022))
        for i in range(6): q=prim('cube',m_plain('#1a2022',.4),size=1,location=(0,-.052,.80+.10*i)); q.scale=(.17,.014,.040); o.append(q)
        o.append(extr('bl',[(-.060,.60),(.060,.60),(.130,.46),(.165,.28),(.130,.10),(.02,-.04),(-.045,.06),(-.060,.30)],.030,m_steel('#93a4a8','#dfeceb','#ffffff',rust=0,rough=.12),bev=.008)); o.append(extr('sl',[(-.020,.52),(.028,.52),(.028,.30),(-.020,.30)],.034,m_plain('#0e1214',.5),bev=0)); return o
    if f<1: return
    if f<=10.2: mv=ei(ramp(f,7.2,10.2),1.4); x=-.88+1.62*mv; zz=.55*(1-ei(ramp(f,5,7.4),2))+.02; rt=.52-.98*mv-.06*math.sin(f*.8)*(1-mv); group(blade(),(x,-.05,zz),(.12,rt,.15),1.0); return
    u=ramp(f,10.2,13.0); sn=ei(ramp(f,15.5,21))*.80
    if u<1: rt=-.46-(6.283-.46+.16)*u; put(piv(blade(),(0,0,.9)),(.34-.50*u,-.02,.826+.06*u+4*.62*u*(1-u)),(.10,rt,.15),1.0)
    else: group(blade(),(-.02,-.02,-.14-sn),(.10,-6.283-.16+.10*math.sin(f*3)*hit-.55*ei(ramp(f,16,21)),.15),1.0)
def syringe2(f): # 주사기 환영체: 큰 주사기가 꽂혀 밀대가 끝까지 눌리면 유리통이 터지고, 삼킨 기억이 거꾸로 솟구친다
    F0=12.6
    if f<F0: return s2.syringe(f)
    gl=m_glass('#dff6ee',.05,.95); lq2=m_liquid('#0f1d0c','#33631d','#9fd04c',.08,emit='#7ab83c',es=.16); O=made(s2.syringe,F0); g=[o for o in O if o.type=='EMPTY']; kill([o for o in O if o.type!='EMPTY']); t=T(f,F0)
    pl=named(g,'pl','rod','cap'); br=named(g,'brl','fl','hub','nd'); tk=[o for o in named(g,'Cube','Cube.001') ]; q=whole(pl); kill(named(g,'lq')); parts=cut(br,17,5,gl,c=(0,-.2,.9),near=.5,jag=.12); throw(parts,t,6,c=(0,.1,.75),out=1.15,up=(.8,3.5),spin=7,g=15,shrink=1-ramp(f,19.5,23)); fly(q,t,(.55,-.25,3.3),(-1.0,5.4,.4),g=15,rest=.18,lay=(-.2,8.0,.6))
    b=math.sin(math.pi*ramp(f,F0-1.0,20.5)**.62); puddle(lq2,.55+.42*eo(ramp(f,F0,17))*(1-.5*ramp(f,18,23)),.05,3,wob=.24)
    if b>.04: crown(lq2,.30+.052*(f-F0),1.34*b,17,9,lean=.42+.16*ramp(f,14,18),thick=.08,drops=15,dropv=(f-F0)*.15,dropk=1.0*(1-ramp(f,15.5,20)))
    j=math.sin(math.pi*ramp(f,F0-.6,18.5)**.8)
    if j>.05: H=1.35*j; o=lathe('jet',[(.001,-.05),(.30,-.02),(.19,.12*H),(.13,.45*H),(.10,.72*H),(.15,.90*H),(.10,H+.03),(.002,H+.07)],lq2,30); subsurf(o); displace(o,.06,3,f*.5)
def crownfall2(f): return s2.crownfall(f if f<11.5 else 11.5+(f-11.5)*1.12)
def halo2(f): # 웃는 가면: 웃는 얼굴 뒤 광륜의 칼날이 펼쳐지고, 웃는 입부터 금이 가 얼굴이 갈라지며 칼날이 사방으로 튄다
    F0=11.2
    if f<F0: return s2.halo(f)
    inn=m_plain('#1a0c10',.5); O=made(s2.halo,16+(f-F0)*.86); k_=[rootof(o) for o in named(O,'mask')]; lift0([o for o in O if o not in k_]); kill(k_); M_=made(s2.halo,F0); m=[rootof(o) for o in named(M_,'mask')]; kill([o for o in M_ if o not in m]); t=T(f,F0+.2)
    p=cut(m,9,12,inn,c=(0,-.2,1.0),near=.6,jag=.10); throw(p,t,4,c=(0,.1,.95),out=1.0,up=(.7,3.0),spin=5,g=13,shrink=1-ramp(f,20,23))
def snail2(f): # 나태의 달팽이: 무거운 껍데기가 굴러와 주저앉고, 입구에서 축 늘어진 몸이 기어 나와 고개를 들었다가 껍데기가 깨지며 함께 녹아내린다
    m=M('shell'); v=coords(m); n=nz(m,v,6,6,.6,.5); finish(m,m.ramp(n,[(.3,hx('#1b161a')),(.52,hx('#5b4c52')),(.76,hx('#a99a92'))]),.35,n,.6,dist=.04,spec=.6); sl=m_liquid('#17131c','#4b4259','#a79fb8',.07); go=m_emit('#b9a4e8',1.4*ramp(f,8,10)*(1-ramp(f,14,18))+.1,'#2c2440'); inn=m_pale('#3a3040','#8a7c98','#d8cce0',.35)
    inn_=eo(ramp(f,0,4),2); rl=ei(ramp(f,2,9.4),1.6); X=-.44; x=X-.56*(1-rl); ang=1.78-3.6*(1-rl); sq=1-.12*math.exp(-abs(f-10.4)*.7)*(f>=9.6); tu=3.1; N_=170; P=[];Rr=[]
    for i in range(N_): t=i/(N_-1); a=t*tu*6.283; r=.055*math.exp(.128*a); P.append((math.cos(a)*r,-.26*(1-t)+.05,math.sin(a)*r)); Rr.append(r*.42+.006)
    k=.66/(.055*math.exp(.128*tu*6.283)); P=[(p*k,y,z*k) for p,y,z in P]; Rr=[q*k for q in Rr]
    o=[tube('sh',P,Rr,m,20,shape=lambda u,a:1+.05*abs(math.sin(u*150))**.6),tube('gl',[(p,y-r*.93,z) for (p,y,z),r in zip(P,Rr)][20:-4],[r*.10 for r in Rr][20:-4],go,6)]
    shell=group(o,(x,.0,.80*sq),(.10,ang,.28),(1.04*inn_+.001,1.04*inn_+.001,1.04*inn_*sq+.001))
    puddle(sl,(.28+.16*rl+.56*eo(ramp(f,9.6,14)))*(1-.6*ramp(f,18,23)),.07,6,wob=.26); w=math.sin(math.pi*ramp(f,9.4,17.5)**.8)
    if w>.05: crown(sl,.54+.036*(f-10),.58*w,12,4,lean=.6,thick=.07,drops=8,dropv=(f-10)*.07,dropk=1-ramp(f,13,18))
    g=back(ramp(f,10.4,13.2),1.2); me=ei(ramp(f,14.6,19.5),1.5); s=.07*math.sin(f*.8)
    if g>.05: # 입구에서 나와 고개를 드는 몸
        bd=m_liquid('#2a2032','#7a688a','#d4c8e2',.12); L_=[(X+.30,.0,.30),(X+.62,-.06,.22),(X+1.02,-.10,.24),(X+1.34,-.14,.44+.10*g),(X+1.40+s,-.18,.84),(X+1.26+s*1.6,-.22,1.10)]; Q=spline([(p,q,z*(1-.88*me)) for p,q,z in L_],60); c=max(8,int(60*cl(g))); Q=Q[:c]; R=[(.27-.13*u+.045*math.exp(-((u-1)/.10)**2))*min(1,(1-u)*14+.35)*(1-.5*me) for u in [i/(c-1) for i in range(c)]]
        b_=tube('bd',Q,R,bd,26,shape=lambda u,a:1+.05*math.sin(u*40)); displace(b_,.035,4,2); e=Q[-3]
        if g>.7:
            for k_ in (-1,1): tip=e+Vector((.10+.10*k_+.04*math.sin(f+k_),-.08*k_-.03,.40*(1-me))); tube('stk',spline([e+Vector((0,-.07*k_,.02)),e+Vector((.03+.05*k_,-.09*k_,.24*(1-me))),tip],14),[.045-.018*i/13 for i in range(14)],bd,12); prim('sph',m_plain('#0a060c',.1,emit='#b9a4e8',es=.7),radius=.062*(1-.6*me),location=tip,segments=16,ring_count=12)
    t=T(f,13.4)
    if t>0: p=cut([shell],12,5,inn,c=(X,-.2,1.2),near=.5,jag=.10); throw(p,t,9,c=(X+.1,.05,.35),out=1.05,up=(.5,2.6),spin=4.5,g=13,shrink=1-ramp(f,20,23),delay=lambda c:max(0,(1.3-c.z)*.10))
OBJ=dict(root2=root2,bog2=bog2,pillar2=pillar2,scalpel2=scalpel2,syringe2=syringe2,crownfall2=crownfall2,halo2=halo2,snail2=snail2)
