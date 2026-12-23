# 3~8부 베기 물건 16점
import sys; sys.path.insert(0,'/tmp/r1640/art'); sys.path.insert(0,'/tmp/r1640/sig')
from kit import *
from cut12 import m_paper,m_glass,m_porcelain,S
from floor12 import m_stone as m_st,slab,flatpoly
from s2 import lathe
from s4 import cube as _cube
def cube(mat,size,loc=(0,0,0),rot=(0,0,0),bev=.02): # 크기를 꼭짓점에 굽는다: 돌·나무 결이 길쭉하게 늘어지지 않게
    q=prim('cube',mat,size=1,location=loc); q.rotation_euler=rot
    for v in q.data.vertices: v.co=(v.co.x*size[0],v.co.y*size[1],v.co.z*size[2])
    (bevel(q,min(bev,.45*min(size)),2) if bev else 0); return q
T2=math.tau
m_em=lambda col,es,base=None:m_plain(base or col,.4,emit=col,es=es*.42)
BR=lambda:m_gold('#1f150a','#6a5026','#cfa861',.40)
IR=lambda r=.2:m_steel('#121417','#434a51','#a3acb2',rust=r,rough=.40)
def m_wood(a='#1c120c',b='#4a3322',c='#8a6a48',seed=0.0,k=(9,9,1.1)):
    m=M('wood'); v=coords(m,k); n=nz(m,v,2.4,8,.62,.8); n2=nz(m,coords(m),16,5,.6); return finish(m,m.ramp(n,[(.30,hx(a)),(.50,hx(b)),(.72,hx(c))]),.72,m.math('ADD',n,m.math('MULTIPLY',n2,.3)),.6,dist=.03,spec=.25)
def m_flesh(a='#2a070a',b='#7a1c20',c='#c4605a'):
    m=M('fl'); v=coords(m); n=nz(m,v,5,7,.6,.5); return finish(m,m.ramp(n,[(.3,hx(a)),(.52,hx(b)),(.76,hx(c))]),.32,n,.6,dist=.03,spec=.6)
def cy(mat,r,h,loc=(0,0,0),ax='z',v=36,bev=.012):
    o=prim('cyl',mat,vertices=v,radius=r,depth=h,location=loc); o.rotation_euler={'z':(0,0,0),'x':(0,math.pi/2,0),'y':(math.pi/2,0,0)}[ax]; (bevel(o,bev,2) if bev else 0); return o
def tor(mat,R,r,loc=(0,0,0),ax='z',seg=48): o=prim('tor',mat,major_radius=R,minor_radius=r,location=loc,major_segments=seg,minor_segments=12); o.rotation_euler={'z':(0,0,0),'x':(0,math.pi/2,0),'y':(math.pi/2,0,0)}[ax]; return o
def stones(n,R,mat,seed,s=(.05,.12),sy=.8):
    r=random.Random(seed)
    for i in range(n): a=T2*i/n+r.uniform(-.2,.2); rock((math.cos(a)*R*r.uniform(.9,1.1),math.sin(a)*R*sy*r.uniform(.9,1.1),.02),r.uniform(*s),mat,i+seed,rot=i,flat=.7)
def linkmesh(mat,L=.30,W=.17,r=.045,seg=56): # 사슬 고리 하나(x-z 평면, 긴 쪽 x)
    P=[]; h=L/2-W/2
    for i in range(seg+1):
        u=i/seg*T2; x=math.cos(u)*W/2+(h if math.cos(u)>0 else -h); P.append((x,0,math.sin(u)*W/2))
    return tube('lk',P,[r]*(seg+1),mat,14,cap=False)
def chain(mat,pts,L=.20,W=.13,r=.028,roll=0): # 점들을 따라 고리를 번갈아 눕혀 잇는다
    P=[Vector(p) for p in pts]; acc=[0]; 
    for a,b in zip(P,P[1:]): acc.append(acc[-1]+(b-a).length)
    n=max(2,round(acc[-1]/(L-2*r))); out=[]
    for i in range(n):
        s=(i+.5)/n*acc[-1]; k=max(j for j in range(len(acc)-1) if acc[j]<=s+1e-9); t=(s-acc[k])/(acc[k+1]-acc[k]); c=P[k].lerp(P[k+1],t); d=(P[min(k+1,len(P)-1)]-P[k]).normalized(); o=linkmesh(mat,L,W,r,36); q=d.to_track_quat('X','Z'); from mathutils import Quaternion as Q; o.rotation_mode='QUATERNION'; o.rotation_quaternion=q@Q((1,0,0),(math.pi/2 if i%2 else 0)+roll); o.location=c; out.append(o)
    return out
# ── 3부 ──
def leakcircuit(p): # 새는 회로: 문이 열린 제어함, 갈라진 관에서 주황빛 힘이 샌다
    ir=IR(.45); dk=m_steel('#0a0b0d','#24282d','#6a7278',rust=.2,rough=.5); em=m_em('#ff7a2a',2.6+1.6*S(p),'#5a1c06'); hot=m_em('#ffd49a',4,'#ffb060'); cu=m_gold('#2a1208','#8a4420','#e09a60',.4); rb=m_plain('#0c0c0e',.5,spec=.5); so=m_soil()
    group([cube(ir,(.74,.40,.86),(0,0,1.02),bev=.03),cube(dk,(.60,.05,.72),(0,-.195,1.02),bev=.01),cube(ir,(.82,.48,.06),(0,0,1.48),bev=.02),cube(ir,(.15,.15,.66),(0,.03,.32),bev=.02),cube(ir,(.52,.40,.07),(0,.03,.035),bev=.02)])
    d=cube(ir,(.66,.035,.78),(.33,0,0),bev=.012); h=[d]+[cube(dk,(.44,.012,.03),(.33,-.022,z),bev=0) for z in (.16,.08,0)]; group(h,(.36,-.20,1.02),(0,0,.86))
    for i in range(3):
        x=-.20+.20*i; tube('em',[(x,-.235,.74),(x+.012*math.sin(i*2),-.238,1.02),(x,-.235,1.30)],[.040,.046,.040],em,14)
        for z in (.74,1.02,1.30): o=tor(cu,.050,.017,(x,-.235,z))
    A=[(-.20,-.235,.74),(-.24,-.30,.56),(-.52,-.34,.30),(-.70,-.20,.07),(-.96,-.06,.05)]; B=[(.20,-.235,.74),(.26,-.30,.52),(.42,-.36,.24),(.62,-.30,.06),(.92,-.16,.05)]
    for c,s in ((A,0),(B,1)): c=spline(c,50); tube('cb',c,.060,rb,16); [tor(cu,.062,.014,c[k]) .__setattr__('rotation_mode','XYZ') for k in ()]
    c=spline(A,50); tube('lk',[Vector(q)+Vector((-.01,-.045,.030)) for q in c[17:32]],[.036*math.sin(math.pi*(i+.5)/15)**.7+.003 for i in range(15)],em,10); tube('lh',[Vector(q)+Vector((-.012,-.074,.044)) for q in c[20:29]],[.015*math.sin(math.pi*(i+.5)/9)**.7+.002 for i in range(9)],hot,8)
    for i in range(3): # 틈에서 바닥으로 떨어지는 힘 방울
        u=(p+i/3)%1; z=.24*(1-u*u)+.02; k=.034*min(1,u*6)*min(1,(1-u)*8)
        if k>.006: q=prim('sph',em,radius=k,location=(-.50-.03*i,-.42,z),segments=14,ring_count=10); q.scale=(.8,.8,1.35)
    q=prim('sph',em,radius=.13,location=(-.53,-.43,.012),segments=24,ring_count=10); q.scale=(1.25,.8,.10)
def rewindreel(p): # 되감는 선: 쇠틀에 걸린 두 감개가 거꾸로 돌며 푸른 선을 감는다
    ir=IR(.3); st=m_steel('#1a1c20','#5c646e','#c2ccd4',rust=.05,rough=.28); tp=m_plain('#1a0f12',.28,spec=.7); em=m_em('#9ab4ff',2.4+1.2*S(p),'#26305e'); 
    group([cube(ir,(1.36,.44,.09),(0,0,.045),bev=.025),cube(ir,(.12,.12,.98),(-.46,.12,.52),bev=.02),cube(ir,(.12,.12,1.16),(.46,.12,.62),bev=.02),cube(ir,(1.04,.10,.10),(0,.12,.56),bev=.02)])
    for x,z,R,fill,k in ((-.46,1.04,.44,.40,1),(.46,1.24,.36,.20,1)):
        o=[]; 
        for y in (-.085,.085):
            o.append(tor(st,R,.020,(0,y,0),'y'))
            for i in range(3): a=i*T2/3; o.append(cube(st,(R*.98,.018,.085),(math.cos(a)*R*.5,y,math.sin(a)*R*.5),(0,-a,0),bev=.006))
        o.append(cy(tp,fill,.12,(0,0,0),'y',48)); o.append(cy(st,.10,.24,(0,0,0),'y',28)); o.append(cy(em,.045,.26,(0,0,0),'y',20,0)); group(o,(x,-.06,z),(0,k*T2/3*p,0))
    # 선: 왼 감개 아래에서 읽는 머리를 지나 오른 감개로
    c=spline([(-.46-.40*.55,-.06,1.04-.40*.83),(-.30,-.07,.52),(0,-.08,.40),(.30,-.07,.62),(.46+.20*.8,-.06,1.24-.20*.6)],60); tube('t',c,.024,em,10); cube(ir,(.24,.20,.20),(0,-.02,.42),bev=.02); cube(BR(),(.12,.06,.12),(0,-.13,.40),bev=.012)
def doorlink(p): # 연결 고리: 두 돌기둥 사이를 잡아 묶은 커다란 쇠고리, 이음새가 달아 있다
    st=m_st('#121214','#36363a','#6e6c70','#a09c9a',2.8); ir=IR(.35); em=m_em('#ff4a30',2.2+1.8*S(p),'#5a0e08'); 
    for s in (-1,1):
        q=cube(st,(.40,.44,1.16),(s*.78,.02,.56),(0,s*-.05,0),bev=.05); displace(q,.03,3,s+2); q=cube(st,(.54,.56,.16),(s*.78,.02,.07),bev=.04); q=cube(st,(.48,.52,.12),(s*.755,.02,1.16),(0,s*-.05,0),bev=.03)
        cube(ir,(.10,.30,.30),(s*.56,-.02,.74),bev=.03); o=linkmesh(ir,.50,.34,.062); o.rotation_euler=(math.pi/2,0,0); o.location=(s*.42,-.02,.74)
    o=linkmesh(ir,.72,.48,.080); o.location=(0,-.02,.74+.012*math.sin(p*T2))
    for s in (-1,1): # 달아오른 이음새
        q=tor(em,.0825,.010,(-.05*s,-.02,.74+s*.20+.012*math.sin(p*T2)),'x',28); q=tor(em,.0825,.010,(.05*s,-.02,.74+s*.20+.012*math.sin(p*T2)),'x',28)
    pass
def darkcore(p): # 어두운 핵: 검은 안개가 갈라진 틈의 심장 같은 결정
    ob=m_steel('#050409','#181428','#5a4e86',rust=0,rough=.20); em=m_em('#a88cff',1.8+1.6*S(p),'#2a1c5a'); fog=m_plain('#23212f',.95,spec=.05); fg2=m_plain('#3a3750',.95,spec=.05); r=random.Random(4); zc=.92+.03*math.sin(p*T2)
    o=prim('ico',ob,subdivisions=2,radius=.36,location=(0,0,0)); 
    for v in o.data.vertices: v.co*=(1+.22*noise.noise(v.co*4.2)); v.co.x*=1-.32*max(0,-v.co.z/.36)*1.1; v.co.z*=1.28; v.co.x+=.05*(1 if v.co.x>0 else -1)*max(0,v.co.z/.4)
    for q in o.data.polygons: q.use_smooth=False
    L=[o]
    for i in range(7): # 금: 결정 겉을 따라
        a=i*.9; c=[]; 
        for k in range(9): u=k/8; th=-1.0+2.0*u; b=a+.5*math.sin(u*5+i); d=Vector((math.cos(b)*math.cos(th),math.sin(b)*math.cos(th),math.sin(th)*1.24)); c.append(d*(.372*(1+.05*noise.noise(d*3))))
        L.append(tube('v',c,[.012*math.sin(math.pi*(k+.6)/9.2) for k in range(9)],em,7))
    group(L,(0,-.05,zc),(0,.05*math.sin(p*T2),.25))
    for i in range(9): # 갈라진 안개: 굵은 소용돌이 자락
        s=-1 if i%2 else 1; b=.30+.10*(i//2); h=[.62,.80,1.25,1.5,1.05,1.30,.55,.75,.95][i]; w=.075+.03*(i%3); sw=.03*math.sin(p*T2+i)
        c=spline([(s*(b+.30),.05+.10*(i%3-1),.0),(s*(b+.22),.02,.22*h),(s*(b+.02+sw),-.04+.10*(i%3-1),.58*h),(s*(b+.14+sw*2),.0,.86*h),(s*(b-.06+sw*3),.04,1.02*h)],40); o=tube('f',c,[w*(1-.92*(k/39)**1.4)*(.75+.25*math.sin(k*.35+i)**2)+.004 for k in range(40)],(fog,fg2)[i%3==0],14); displace(o,.030,4,i); subsurf(o)
    for i in range(8): a=i*.785; q=prim('sph',(fog,fg2)[i%2],radius=.17+.05*(i%3),location=(math.cos(a)*.46,math.sin(a)*.26,.06),segments=24,ring_count=16); q.scale=(1.35,1,.58); displace(q,.05,4,i)
# ── 5부 ──
def insul(mat,x,y,z0,n=4,R=.15):
    return [lathe('in',[(R*.55,z0+.085*i),(R,z0+.02+.085*i),(R*.96,z0+.05+.085*i),(R*.55,z0+.075+.085*i)],mat,30,at=(x,y,0)) for i in range(n)]
def powercoupling(p): # 동력 연결: 두 놋쇠 기둥 사이 굵은 동력줄, 가운데 조임쇠
    br=BR(); ir=IR(.2); rb=m_plain('#120c0a',.45,spec=.5); em=m_em('#ffb04a',2.2+1.6*S(p),'#6a3408')
    for s in (-1,1):
        lathe('b',[(0,0),(.27,0),(.27,.06),(.20,.12),(.13,.16),(.11,.72),(.15,.76),(.15,.82),(0,.82)],br,36,at=(s*.80,0,0)); insul(ir,s*.80,0,.82); prim('sph',br,radius=.13,location=(s*.80,0,1.26),segments=28,ring_count=18)
        for k in range(6): a=k*T2/6; prim('sph',ir,radius=.022,location=(s*.80+math.cos(a)*.235,math.sin(a)*.235,.066),segments=10,ring_count=6)
    c=spline([(-.80,-.02,1.26),(-.52,-.05,1.02),(-.18,-.06,.86),(0,-.06,.84),(.18,-.06,.86),(.52,-.05,1.02),(.80,-.02,1.26)],90)
    for k in range(3): tube('c',[Vector(q)+Vector((0,math.cos(i*.42+k*T2/3)*.045,math.sin(i*.42+k*T2/3)*.045)) for i,q in enumerate(c)],.050,rb,12)
    for q in (14,24,65,75): t=(c[q+1]-c[q-1]).normalized(); o=tor(em,.098,.020,c[q]); o.rotation_euler=t.to_track_quat('Z','Y').to_euler()
    cy(br,.155,.30,(0,-.06,.84),'x',36,.02); [tor(ir,.160,.024,(x,-.06,.84),'x') for x in (-.12,.12)]; q=tor(em,.158,.018,(0,-.06,.84),'x'); cube(ir,(.10,.10,.12),(0,-.06,1.02),bev=.015); cy(br,.034,.22,(0,-.06,1.04),'y',16)
def pipejoint(p): # 배관 이음: 바닥에서 솟아 굽은 놋쇠관, 이음 테가 벌겋게 달아 있다
    br=m_gold('#1c1009','#74451f','#d08a4c',.42); ir=IR(.3); em=m_em('#ff6a22',2.4+1.8*S(p),'#6a1c04'); st=m_st('#121214','#36363a','#6e6c70','#a09c9a',2.8)
    c=spline([(-.62,0,-.05),(-.62,0,.55),(-.56,0,.94),(-.30,0,1.20),(0,0,1.26),(.30,0,1.20),(.56,0,.94),(.62,0,.55),(.62,0,-.05)],110); tube('p',c,.165,br,32)
    for q in (12,30,80,97): t=(c[q+1]-c[q-1]).normalized(); o=tor(br,.170,.030,c[q]); o.rotation_euler=t.to_track_quat('Z','Y').to_euler()
    for x in (-.045,.045): # 이음 테 두 장과 볼트
        cy(ir,.285,.062,(x,0,1.26),'x',40,.012)
    cy(em,.262,.040,(0,0,1.26),'x',40,0)
    for k in range(8): a=k*T2/8+.2; cy(br,.030,.24,(0,math.cos(a)*.235,1.26+math.sin(a)*.235),'x',6,.004)
    for x in (-.62,.62): o,f=slab(.34,.10,st,int(9+x*3),.08); o.location=(x,0,0); tor(ir,.19,.035,(x,0,.115))
    for i in range(4): u=(p+i/4)%1; k=.034*math.sin(math.pi*min(1,u+.12)); z=1.0-.95*u*u; prim('sph',em,radius=max(.002,k),location=(.004*i,-.10+.05*(i%2),z),segments=12,ring_count=8).scale=(.8,.8,1.6) # 방울져 떨어지는 쇳물
def boundshard(p): # 명령선: 시계판 조각이 보랏빛 선에 칭칭 묶여 말뚝에 매였다
    fc=m_pale('#4c4436','#9c8e70','#dccfae',.5); dk=m_plain('#141012',.5); br=BR(); em=m_em('#b98aff',2.2+1.5*S(p),'#3a1c66'); ir=IR(.3)
    P=[(-.10,-.02)]+[(math.cos(a)*1.02,math.sin(a)*1.02) for a in [math.radians(24+x*(132-24)/18) for x in range(19)]]+[]; Q=[(x,z) for x,z in P]
    o=[extr('f',Q,.10,fc,bev=.014)]; rim=[(math.cos(a)*1.02,0,math.sin(a)*1.02) for a in [math.radians(24+x*(132-24)/30) for x in range(31)]]; o.append(tube('rm',rim,.062,br,14))
    for h in range(1,5): a=math.radians(h*30-2); L=.20 if h%3==0 else .15; o.append(cube(dk,(L,.02,.045),(math.cos(a)*.84,-.055,math.sin(a)*.84),(0,-a,0),bev=0))
    a=math.radians(74); o.append(extr('h',[(-.03,0),(-.05,.36),(0,.62),(.05,.36),(.03,0)],.03,dk,bev=0)); o[-1].rotation_euler=(0,.30,0); o[-1].location=(0,-.075,.04); bob=.02*math.sin(p*T2); g=group(o,(.10,0,.34+bob),(0,.06,0),1.05)
    for k in range(4): # 감긴 선
        z=.60+.20*k; w=[.42,.68,.70,.57][k]; x0=[.21,.29,.135,.04][k]; c=[]
        for i in range(41): a=i/40*T2; c.append((x0+.06+math.cos(a)*w,math.sin(a)*.105,z+bob+.07*math.cos(a+k)))
        tube('w',c,.020,em,8,cap=False)
    for s in (-1,1): cone=lathe('s',[(0,-.05),(.075,-.05),(.060,.34),(.085,.38),(.085,.44),(0,.46)],ir,16,at=(s*.86,-.06,0)); c=spline([(s*.86,-.06,.36),(s*.60,-.10,.40),((-.14,-.05,.60+bob-.07) if s<0 else (.68,-.05,.60+bob+.07))],20); tube('l',c,.020,em,8); tor(em,.078,.018,(s*.86,-.06,.34))
def commandring(p): # 명령 고리: 문 앞을 막아선 굵은 쇠고리 하나, 자물쇠 달린 받침에 꽂혔다
    ir=IR(.25); br=BR(); em=m_em('#ffb648',2.0+1.6*S(p),'#6a3a08'); st=m_st('#121214','#36363a','#6e6c70','#a09c9a',2.8); z=.80
    tor(ir,.56,.092,(0,0,z),'y',72)
    for k in range(10): # 고리 겉의 놋쇠 띠와 달아오른 눈금
        a=k*T2/10+.31; 
        if k%2==0: o=tor(br,.100,.026,(math.cos(a)*.56,0,z+math.sin(a)*.56)); o.rotation_euler=(0,-a+0,0); o.rotation_euler=Vector((-math.sin(a),0,math.cos(a))).to_track_quat('Z','Y').to_euler()
        else: q=cube(em,(.15,.03,.030),(math.cos(a)*.56,-.092,z+math.sin(a)*.56),(0,-a+math.pi/2,0),bev=0)
    cube(st,(.72,.46,.16),(0,0,.07),bev=.04); cube(br,(.34,.30,.22),(0,0,.22),bev=.03); cube(ir,(.20,.32,.16),(0,-.02,.24),bev=.02); cy(em,.030,.02,(0,-.186,.26),'y',16,0); cube(em,(.022,.02,.07),(0,-.186,.215),bev=0)
    lathe('k',[(0,0),(.075,0),(.10,.06),(.06,.13),(0,.15)],br,20,at=(0,0,1.44)); pass
def orderthread(p): # 지시의 실: 하프처럼 선 놋쇠 틀에 붉은빛 실이 팽팽하다
    br=BR(); wd=m_wood('#1a0d0a','#4a2418','#8a5038'); em=m_em('#ff4a5c',2.6+1.4*S(p),'#6a1018'); 
    a=spline([(-.56,0,.10),(-.60,0,.60),(-.52,0,1.14),(-.22,0,1.40),(.16,0,1.30),(.50,0,1.44),(.62,0,1.36)],70); tube('fr',a,[.070+.018*math.sin(i*.09) for i in range(70)],br,20); b=spline([(-.56,0,.10),(-.10,0,.20),(.34,0,.56),(.62,0,1.36)],50); tube('sb',b,[.095-.03*(i/49) for i in range(50)],wd,20)
    lathe('ft',[(0,0),(.34,0),(.34,.05),(.24,.10),(.12,.14),(0,.15)],br,36,at=(-.40,0,0)); prim('sph',br,radius=.085,location=(.64,0,1.38),segments=20,ring_count=14); prim('sph',br,radius=.075,location=(-.58,0,.14),segments=20,ring_count=14)
    for i in range(6):
        x=-.42+.165*i; top=min(a,key=lambda q:abs(q.x-x)+(5 if q.z<1.05 else 0)); bt=min(b,key=lambda q:abs(q.x-x)); w=.016*math.sin(p*T2*2+i*1.3); tube('s',[(x,-.02,bt.z+.02),(x+w,-.03,(bt.z+top.z)/2),(x,-.02,top.z-.03)] if 0 else spline([(x,-.02,bt.z+.02),(x+w*.7,-.03,bt.z*.66+top.z*.34),(x+w*.7,-.03,bt.z*.33+top.z*.67),(x,-.02,top.z-.03)],20),.016,em,8); prim('sph',br,radius=.030,location=(x,-.05,top.z-.01),segments=12,ring_count=8)
# ── 6부 ──
def leashpost(p): # 의존 신호: 말뚝 하나에 매인 목줄 둘
    wd=m_wood(); ir=IR(.3); lt=m_plain('#5a2c1c',.55,spec=.35); br=BR(); em=m_em('#ff7ab8',2.0+1.6*S(p),'#5a1238'); so=m_soil()
    o=lathe('p',[(0,-.05),(.155,-.05),(.140,.5),(.150,1.0),(.128,1.30),(0,1.30)],wd,28); displace(o,.02,4,2); lathe('cp',[(.17,1.22),(.18,1.34),(.12,1.42),(0,1.46)],ir,28); [tor(ir,.158,.028,(0,0,z)) for z in (.42,1.02)]
    tor(ir,.095,.024,(0,-.17,1.00),'y',36)
    for s in (-1,1): # 줄과 목걸이
        c=spline([(s*.02,-.19,.92),(s*.20,-.24,.60),(s*.40,-.26,.30),(s*.58,-.24,.16)],50); tube('l',c,.034,lt,12); k=c[25]; tor(em,.046,.020,k).rotation_euler=(c[26]-c[24]).to_track_quat('Z','Y').to_euler()
        g=[tor(lt,.200,.045,(0,0,0),'z',44)]; g[0].scale=(1,1,1.9); g+= [cube(br,(.11,.05,.13),(0,-.215,0),bev=.012),tor(br,.045,.013,(0,-.235,-.085),'y',24)]+[prim('sph',br,radius=.018,location=(math.cos(a)*.236,math.sin(a)*.236,0),segments=8,ring_count=6) for a in [T2*i/9 for i in range(9)]]; group(g,(s*.76,-.20,.12),(.24,s*.10,s*.4),1.0)
    stones(7,.30,so,5,(.05,.10))
def bindchain(p): # 속박 사슬: 쇠말뚝 둘 사이에 엇갈려 걸린 사슬과 가운데 자물쇠
    ir=IR(.25); br=BR(); em=m_em('#b07aff',2.2+1.6*S(p),'#32145e'); st=m_st('#121214','#36363a','#6e6c70','#a09c9a',2.8)
    for s in (-1,1):
        lathe('p',[(0,-.05),(.10,-.05),(.085,1.28),(.12,1.32),(.12,1.38),(.03,1.60),(0,1.62)],ir,8,at=(s*.80,0,0)); o,f=slab(.26,.14,st,int(6+s),.08); o.location=(s*.80,0,0); [tor(ir,.105,.030,(s*.80,0,z)) for z in (.36,1.16)]
    d=.020*math.sin(p*T2)
    for a,b in (((-.72,-.04,1.16),(-.13,-.10,.84+d)),((.72,-.04,1.16),(.13,-.10,.84+d)),((-.72,-.04,.36),(-.12,-.10,.62+d)),((.72,-.04,.36),(.12,-.10,.62+d))): m=(Vector(a)+Vector(b))/2+Vector((0,0,-.05)); chain(ir,spline([a,m,b],24),.21,.14,.030)
    cube(br,(.36,.17,.36),(0,-.11,.70+d),bev=.045); o=tube('sh',spline([(-.11,-.11,.86+d),(-.115,-.11,1.00+d),(0,-.11,1.11+d),(.115,-.11,1.00+d),(.11,-.11,.86+d)],30),.034,ir,14); cy(em,.046,.03,(0,-.20,.73+d),'y',20,0); extr('kh',[(-.022,.0),(-.034,-.12),(.034,-.12),(.022,0)],.03,em,bev=0).location=(0,-.20,.72+d); [tor(em,.050,.016,(x,-.11,.86+d)) for x in (-.11,.11)]
# ── 7부 ──
def loopring(p): # 순환 고리: 한 번 꼬여 제자리로 돌아오는 젖은 도로 띠, 푸른 신호빛이 돈다
    rd=m_steel('#0c0f14','#2c343e','#7c8a98',rust=0,rough=.34); ln=m_em('#dfeeff',1.0,'#9ab0c8'); em=m_em('#5aa8ff',3.2,'#153a7a'); ir=IR(.2); n=160; R=.60; w=.24; z0=.92; V=[];Fc=[]
    def P(u,v): a=u*T2; h=a/2+.4; r=R+v*math.cos(h); return Vector((r*math.cos(a)*1.06,v*math.sin(h)*.95-.0+.18*math.sin(a)*.2,z0+r*math.sin(a)*.98))
    for i in range(n):
        for v in (-w,-w*.5,0,w*.5,w): V.append(P(i/n,v))
    for i in range(n):
        for k in range(4):
            a,b=i*5+k,i*5+k+1
            if i<n-1: Fc.append((a,b,b+5,a+5))
            else: Fc.append((a,b,4-(k+1),4-k)) # 뒤집혀 이어진다
    o=obj('mb',V,Fc,rd); q=o.modifiers.new('so','SOLIDIFY'); q.thickness=.05; q.offset=0; subsurf(o)
    for i in range(12): # 가운데 흰 점선
        u0=i/12; c=[P((u0+j*.0065)%1,0) for j in range(7)]; m=[]; tube('d',c,.030,ln,8)
    for i in range(3): u=(p/3+i/3)%1; prim('sph',em,radius=.085,location=P(u,0),segments=20,ring_count=14)
    for s in (-1,1): c=[P(i/n,s*w) for i in range(n+1)]; tube('e',c,.028,ir,10,cap=False)
    lathe('b',[(0,0),(.42,0),(.42,.06),(.24,.12),(.12,.20),(.09,.30),(0,.30)],ir,36)
# ── 8부 ──
def circuitslab(p): # 외곽 회로: 검은 돌기둥에 새겨진 초록 회로
    st=m_st('#0b0c0f','#24262c','#4c5058','#7c8088',2.6); em=m_em('#5affc0',1.8+1.8*S(p),'#0c4a34'); br=m_gold('#241008','#7a4020','#d08a5a',.42); rb=m_plain('#0a0c0d',.5,spec=.5); so=m_soil()
    o=extr('s',[(-.40,-.05),(-.44,.30),(-.38,1.40),(-.20,1.62),(.12,1.70),(.36,1.44),(.42,.36),(.40,-.05)],.34,st,bev=.045); displace(o,.012,3,2); y=-.182
    L=[[(-.24,.14),(-.24,.62),(-.08,.78),(-.08,1.36)],[(.0,.14),(.0,.50),(.16,.66),(.16,1.02)],[(.24,.14),(.24,.86),(.10,1.12),(.10,1.46)],[(-.24,.62),(-.30,.72),(-.30,1.12)]]
    for c in L: tube('c',[(x,y,z) for x,z in c],.017,em,8); x,z=c[-1]; cy(em,.044,.03,(x,y,z),'y',20,0); cy(st,.020,.036,(x,y,z),'y',12,0)
    for z in (.30,1.22): cube(br,(.92 if z<1 else .84,.40,.075),(0,0,z),bev=.02); [cy(br,.036,.05,(x,-.20,z),'y',6,.004) for x in (-.36,0,.36)]
    for s in (-1,1): c=spline([(s*.22,-.14,.12),(s*.42,-.34,.06),(s*.74,-.24,.05),(s*.98,-.04,.05)],36); tube('k',c,.052,rb,14); [tor(br,.056,.014,c[j]).__setattr__('rotation_euler',(c[j+1]-c[j-1]).to_track_quat('Z','Y').to_euler()) for j in (10,24)]
    pass
def unioncircuit(p): # 합일 회로: 붉은 살줄기가 얽혀 붙든 심장 모양 관, 쇠집게 넷이 물고 있다
    fl=m_flesh(); ir=IR(.2); em=m_em('#ff4a3a',1.8+2.2*S(p),'#5a0c08'); br=BR(); k=1+.035*math.sin(p*T2); r=random.Random(3)
    o=prim('sph',em,radius=.30,location=(0,0,.86),segments=40,ring_count=26); o.scale=(.92*k,.8*k,1.12*k); displace(o,.03,4,1)
    for i in range(9): # 감싼 살줄기
        a=i*T2/9; c=[]
        for j in range(40): u=j/39; b=a+u*3.0*(1 if i%2 else -1); R=.33*k*math.sin(math.pi*(.10+.80*u))**.55+.02; c.append((math.cos(b)*R,math.sin(b)*R*.88,.44+.86*u))
        q=tube('f',c,[.046*(1-.35*abs(2*j/39-1))*(1+.12*math.sin(j*.9+i)) for j in range(40)],fl,12); displace(q,.012,7,i)
    for i in range(4): a=i*T2/4+.6; c=spline([(math.cos(a)*.80,math.sin(a)*.60,-.04),(math.cos(a)*.66,math.sin(a)*.50,.44),(math.cos(a)*.60,math.sin(a)*.46,.86),(math.cos(a)*.34,math.sin(a)*.27,1.14)],40); tube('cl',c,[.062-.034*(j/39) for j in range(40)],ir,12); prim('sph',br,radius=.075,location=c[15],segments=18,ring_count=12); prim('sph',br,radius=.055,location=c[28],segments=18,ring_count=12)
    for i in range(6): a=i*T2/6+.2; c=spline([(math.cos(a)*.10,math.sin(a)*.08,.50),(math.cos(a)*.26,math.sin(a)*.20,.22),(math.cos(a)*.50,math.sin(a)*.36,.05),(math.cos(a)*(.78+.12*(i%2)),math.sin(a)*.54,.02)],36); q=tube('r',c,[.062*(1-.75*(j/35))+.006 for j in range(36)],fl,12); displace(q,.012,6,i+20)
    lathe('top',[(0,1.24),(.13,1.24),(.15,1.30),(.10,1.38),(.05,1.50),(0,1.52)],ir,24)
def goldcircuit(p): # 지키는 회로: 금빛 창살 등롱 속에 갇힌 맑은 핵
    br=m_gold('#2a1a08','#8a6420','#f0c868',.32); em=m_em('#ffce6a',2.6+1.8*S(p),'#8a5a18'); st=m_st('#1a1712','#4a4236','#857a66','#b8ac94',2.8); z0=.34
    cube(st,(.86,.70,.14),(0,0,.06),bev=.035); lathe('b',[(0,.12),(.34,.12),(.34,.18),(.24,.24),(.26,.34),(0,.34)],br,8)
    o=prim('ico',em,subdivisions=1,radius=.20,location=(0,0,.86+.025*math.sin(p*T2)),rotation=(.3,.2,p*T2/5)); o.scale=(1,1,1.35); 
    for q in o.data.polygons: q.use_smooth=False
    for i in range(8): # 굽은 살
        a=i*T2/8+T2/16; c=spline([(math.cos(a)*.25,math.sin(a)*.22,.34),(math.cos(a)*.43,math.sin(a)*.38,.60),(math.cos(a)*.45,math.sin(a)*.40,.92),(math.cos(a)*.30,math.sin(a)*.27,1.24),(math.cos(a)*.10,math.sin(a)*.09,1.42)],40); tube('r',c,.030,br,10); prim('sph',br,radius=.046,location=c[18],segments=14,ring_count=10)
    for z,R in ((.60,.43),(.92,.455),(1.24,.30)): q=tor(br,R,.022,(0,0,z)); q.scale=(1,.885,1)
    lathe('t',[(0,1.38),(.14,1.38),(.16,1.44),(.08,1.50),(.05,1.60),(.07,1.66),(0,1.76)],br,24)
def spaceknot(p): # 공간의 매듭: 거미줄처럼 얇아진 방벽 한가운데 굵게 묶인 매듭
    sv=m_steel('#2a2024','#8a7a82','#efe4ea',rust=0,rough=.24); em=m_em('#e0283c',2.0+1.8*S(p),'#5a0a14'); wb=m_plain('#b8aab2',.5,spec=.4); n=140; z0=.92; c=[]; d=[]
    for i in range(n+1): # 세잎 매듭
        t=i/n*T2; q=Vector(((math.sin(t)+2*math.sin(2*t))*.135,-.17*math.sin(3*t),z0+(math.cos(t)-2*math.cos(2*t))*.135)); c.append(q); d.append(q)
    for k in range(3): tube('k',[q+Vector((math.cos(i*.55+k*T2/3)*.034,math.sin(i*.55+k*T2/3)*.034,math.sin(i*.40+k*T2/3)*.034)) for i,q in enumerate(c)],.036,(sv,sv,em)[k],10,cap=False)
    for i in range(7): # 거미줄 살과 가로줄
        a=math.radians(-28+i*(236/6)); e=Vector((math.cos(a)*1.02,.04,max(.02,z0+math.sin(a)*.86))); b=Vector((math.cos(a)*.34,.0,z0+math.sin(a)*.34)); tube('w',[b,b.lerp(e,.5)+Vector((0,0,-.015)),e],[.017,.012,.006],wb,8)
    for q in (.46,.66,.86):
        for i in range(6):
            a0,a1=[math.radians(-28+j*(236/6)) for j in (i,i+1)]; A=Vector((math.cos(a0)*q,.02,max(.03,z0+math.sin(a0)*q*.86))); B=Vector((math.cos(a1)*q,.02,max(.03,z0+math.sin(a1)*q*.86))); m=(A+B)/2; m+= (Vector((0,.02,z0))-m)*.10; tube('w',[A,m,B],.0085,wb,6)
OBJ={'leakcircuit':(leakcircuit,2.6,(0,0,.78)),'rewindreel':(rewindreel,2.5,(0,0,.82)),'doorlink':(doorlink,2.6,(0,0,.64)),'darkcore':(darkcore,2.5,(0,0,.76)),'powercoupling':(powercoupling,2.6,(0,0,.72)),'pipejoint':(pipejoint,2.5,(0,0,.76)),'boundshard':(boundshard,2.7,(.02,0,.78)),'commandring':(commandring,2.3,(0,0,.80)),'orderthread':(orderthread,2.3,(0,0,.78)),'leashpost':(leashpost,2.5,(0,0,.74)),'bindchain':(bindchain,2.6,(0,0,.80)),'loopring':(loopring,2.6,(0,0,.88)),'circuitslab':(circuitslab,2.6,(0,0,.82)),'unioncircuit':(unioncircuit,2.4,(0,0,.74)),'goldcircuit':(goldcircuit,2.3,(0,0,.86)),'spaceknot':(spaceknot,2.6,(0,0,.86))}
