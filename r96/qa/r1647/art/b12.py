# R1654 고유 스킬이 없던 중간보스 둘: 꼭두각시 실안개(잠들지 못하는 마을) · 최초명령 코어 오염체(최초명령의 세계)
from b10 import *
CAM=Vector((0,-math.cos(math.radians(28)),math.sin(math.radians(28)))) # 카메라가 있는 쪽
def key(K,f): # {칸:값(숫자·튜플)} 사이를 부드럽게 잇는다
    T=sorted(K); f=max(T[0],min(T[-1],f))
    for a,b in zip(T,T[1:]):
        if f<=b:
            u=sm((f-a)/(b-a)); p,q=K[a],K[b]; return p+(q-p)*u if isinstance(p,(int,float)) else Vector([x+(y-x)*u for x,y in zip(p,q)])
    return K[T[-1]]
def m_hanji(k=1.0,wet=False): # 젖은 한지: 누르스름한 잿빛에 가는 섬유 결. wet = 물에 젖어 짙어진 자락
    m=M('hj'); v=coords(m,(1,1,.6)); n=nz(m,v,5.5,5,.55,.9); C=('#2b2a2c','#56524d','#807a70') if wet else ('#6c675e','#aea796','#ddd6c4'); return finish(m,m.ramp(n,[(.30,hx(dim(C[0],k))),(.50,hx(dim(C[1],k))),(.74,hx(dim(C[2],k)))]),.88,n,.28)
def ribbon(name,P,W,mat,th=.018,tw=0.0,rag=0.0,seed=0): # 화면 쪽을 보는 띠. tw = 길이를 따라 비트는 각, rag = 끝이 해진 정도
    n=len(P); V=[]; Fc=[]; r=random.Random(seed)
    for i,p in enumerate(P):
        t=(P[min(i+1,n-1)]-P[max(i-1,0)]); t=t.normalized() if t.length>1e-6 else Vector((0,0,-1)); s=t.cross(CAM); s=s.normalized() if s.length>1e-3 else Vector((1,0,0)); s=Matrix.Rotation(tw*i/(n-1),3,t)@s; w=W[i]*(1+rag*r.uniform(-1,1)*(i/(n-1))**2); b=t.cross(s)
        for j in range(5): q=j/2-1; V.append(p+s*w*q+b*.020*math.cos(q*3.1+i*.6))
    for i in range(n-1):
        for j in range(4): a=i*5+j; Fc.append((a,a+1,a+6,a+5))
    o=obj(name,V,Fc,mat); q=o.modifiers.new('so','SOLIDIFY'); q.thickness=th; q.offset=0; return subsurf(o)
def flat(o,k=.55): o.scale=(1,k,1); return o
# 자세: 허리(hip)·가슴(ch)·머리(hd)·두 손(hl,hr)·두 발(fl,fr)·조종대 가운데(br)와 기운 각(ba), 자락 폭(hem)
A={'hip':{0:(.05,0,.07),1.5:(.05,0,.10),4.2:(.02,0,.52),6.4:(0,0,.66),8.7:(0,.06,.80),9.7:(0,-.04,.60),12.2:(0,-.04,.56),14.6:(.03,-.02,.26),16.0:(.05,0,.10),18.5:(.04,-.02,.03),23:(.04,0,.02)},
 'ch':{0:(-.18,-.12,.12),1.5:(-.14,-.10,.22),4.2:(-.03,0,.98),6.4:(.02,0,1.14),8.7:(0,.16,1.30),9.7:(0,-.36,.86),12.2:(0,-.38,.80),14.6:(-.06,-.28,.46),16.0:(-.18,-.24,.17),18.5:(-.12,-.24,.06),23:(-.12,-.24,.04)},
 'hd':{0:(-.44,-.22,.13),1.5:(-.36,-.18,.36),4.2:(-.10,-.04,1.36),6.4:(.09,-.04,1.47),8.7:(-.05,.10,1.66),9.7:(.02,-.62,1.06),12.2:(.03,-.66,.96),14.6:(-.14,-.54,.52),16.0:(-.40,-.48,.15),18.5:(-.34,-.48,.05),23:(-.34,-.48,.02)},
 'hl':{0:(-.62,-.34,.05),1.8:(-.62,-.30,.10),4.2:(-.50,-.10,1.02),6.4:(-.62,-.06,1.28),8.6:(-.40,.10,1.86),9.5:(-.62,-.46,.34),10:(-.66,-.52,.10),12.4:(-.64,-.52,.10),15:(-.70,-.48,.05),23:(-.70,-.48,.04)},
 'hr':{0:(.52,-.30,.05),2.2:(.52,-.28,.08),4.8:(.40,-.10,.86),6.6:(.60,-.06,1.10),8.7:(.42,.10,1.88),9.5:(.64,-.40,.36),10:(.68,-.46,.10),12.4:(.66,-.46,.10),15:(.70,-.40,.05),23:(.70,-.40,.04)},
 'fl':{0:(-.10,.05,.03),3:(-.12,.02,.04),6.4:(-.12,0,.10),8.7:(-.13,.06,.20),9.7:(-.18,.02,.03),14:(-.22,.04,.03),23:(-.24,.04,.0)},
 'fr':{0:(.24,.02,.03),3:(.18,.02,.04),6.4:(.12,0,.15),8.7:(.12,.10,.26),9.7:(.19,.05,.03),14:(.26,.04,.03),23:(.28,.04,.0)},
 'br':{0:(0,0,1.10),2:(0,0,1.36),6.4:(0,0,2.04),8.6:(0,.06,2.14),9.9:(0,-.20,1.86),12.0:(0,-.20,1.90)},'ba':{0:0.0,2:.10,4.4:-.22,6.4:.16,8.6:-.10,9.9:.06,12.0:.0},'hem':{0:.46,3:.40,6.4:.31,8.7:.27,9.9:.44,12:.44,16.4:.56,23:.58}}
def puppet(f): # 꼭두각시 실안개: 젖은 한지처럼 납작하던 몸이 실에 끌려 벌떡 일어나고, 두 소매가 머리 위로 젖혀졌다가 '철썩' 바닥을 후려친다. 실이 하나씩 끊기면 몸은 종이처럼 구겨져 쓰러지고 조종대가 떨어진다
    P={k:key(v,f) for k,v in A.items()}; hj=m_hanji(); hd_=m_hanji(.82); wt=m_hanji(1,True); hair=m_plain('#141216',.55); red=ramp(f,7.4,9.2)*(1-ramp(f,11.4,13)); lim=ramp(f,18.4,23)
    sash=m_plain('#4a1a1c',.8); eye=m_emit('#ff2a22',.5+3.4*red,'#5a0c0c'); tm=m_emit(('#c9c4bd','#e0281c')[red>.35],.20+1.0*red,'#8d8a86'); wood=m_pale('#1e1511','#4b3426','#86664a',.6); O=[]
    sway=.05*math.sin(f*1.1)*ramp(f,4,6)*(1-ramp(f,8,9)); hip,ch,hd=P['hip'],P['ch']+Vector((sway,0,0)),P['hd']+Vector((sway*1.6,0,0)); hem=P['hem']
    # 두루마기: 발목에서 목까지 한 겹의 납작한 자루. 자락에 주름, 아래 띠는 젖어 짙다
    fm=(P['fl']+P['fr'])*.5; low=Vector((fm.x*.6+hip.x*.4,hip.y,max(.015,min(hip.z-.05,fm.z+.10)))); nk=ch+(hd-ch)*.42; C=[low,low.lerp(hip,.55),hip,hip.lerp(ch,.55),ch,nk]; S=spline(C,40); sq=ramp(hip.z,.08,.5)
    R=lr_([hem,hem*.86,.225+.07*(1-sq),.205+.05*(1-sq),.250,.075],40); O.append(tube('robe',S,R,hj,40,shape=lambda u,a:1+(.13*math.sin(a*7+1.3)+.06*math.sin(a*12))*max(0,1-u*2.3)+.05*math.sin(a*3+u*9)*(1-sq)))
    crm=ramp(f,14.5,18); displace(O[-1],.030+.05*(1-sq)+.10*crm,4.5+2.5*crm,3); k=7; O.append(tube('hemb',S[:k],[r*1.035 for r in R[:k]],wt,40,shape=lambda u,a:1+(.13*math.sin(a*7+1.3)+.06*math.sin(a*12))+.05*math.sin(a*19+2),cap=False)); displace(O[-1],.030+.05*(1-sq)+.10*crm,4.5+2.5*crm,3)
    for o in O: # 앞뒤로 납작하게: 몸 줄기 둘레에서 눌러 준다
        for v in o.data.vertices: q=min(S,key=lambda s:abs(s.z-v.co.z)+abs(s.y-v.co.y)*.3); v.co.y=q.y+(v.co.y-q.y)*.52
    up=(ch-hip); up=up.normalized() if up.length>.05 else Vector((0,0,1)); fr=up.cross(Vector((1,0,0))); fr=-fr.normalized() if fr.y>0 else fr.normalized(); fr=fr if fr.length>.1 else Vector((0,-1,0))
    if sq>.25: # 허리띠와 겹친 깃, 고름
        w0=hip.lerp(ch,.30); O.append(ribbon('sash',[w0+Vector((x,0,0))+fr*(.125*math.sqrt(max(0,1-(x/.215)**2))+.012) for x in [-.205+.041*i for i in range(11)]],[.036]*11,sash))
        for (a,b) in (((-.105,.0),(.075,-.30)),((.105,.0),(-.03,-.20))): O.append(ribbon('col',[ch+up*(.12+(b[1]-a[1]+0)*u+a[1])+Vector((a[0]+(b[0]-a[0])*u,0,0))+fr*(.115+.05*math.sin(u*2.6)) for u in [i/6 for i in range(7)]],[.030]*7,wt))
        O.append(ribbon('tie',[w0+fr*.16+Vector((.06+.03*math.sin(i*.8+f*.5),0,-.055*i)) for i in range(6)],[.022,.026,.026,.024,.022,.016],sash))
    # 두 팔: 어깨 → 손목은 넓은 소매, 손목부터는 길게 늘어진 한삼. 앞선 손을 뒤따라 채찍처럼 휜다
    for sd,k in ((-1,'hl'),(1,'hr')):
        h=P[k]; sh=ch+up*.05+Vector((sd*.20,0,0)); d=h-sh; el=(sh+h)*.5+Vector((sd*.10,.06,-.10*sq)); O.append(flat(tube('arm',spline([sh,el,h],14),lr_([.085,.088,.080],14),hj,16),1)); displace(O[-1],.020,5,2+sd)
        Q=[h]; seg=.125; n=8
        for i in range(1,n):
            t=key(A[k],f-i*.42)+Vector((sd*.055*i,-.02*i,-.045*i*(.6 if f<9 else 1.6))); v=t-Q[-1]; v=v.normalized() if v.length>.02 else Vector((sd*.8,-.3,-.5)).normalized(); q=Q[-1]+v*seg; q.z=max(.022,q.z); Q.append(q)
        S2=spline(Q,22); O.append(ribbon('slv',S2,[.085+.035*(i/21) for i in range(22)],hd_,tw=.5*sd*(1-ramp(f,9,10)),rag=.25,seed=5+sd)); O.append(ribbon('slt',S2[17:],[.120,.123,.126,.128,.126],wt,th=.026,rag=.30,seed=5+sd))
        P['w'+k]=S2[0]
    for k in ('fl','fr'): # 짚신
        q=P[k]; O.append(put(prim('sph',m_pale('#3a3226','#6f6148','#9c8c6a',.9),radius=.062,segments=16,ring_count=10),(q.x,q.y-.05,q.z+.02),(.35*ramp(q.z,.06,.2),0,0),(.80,1.45,.55)))
    # 얼굴: 납작한 종이 얼굴에 핏발 선 눈, 상투
    til=key({0:1.2,3:.9,6.4:.34,8.7:-.20,9.7:.10,12.2:.16,16.4:1.35,23:1.35},f); nod=key({0:0.0,6.4:.10,8.7:-.30,9.7:.62,12.2:.70,16.4:.3,23:.3},f); H=[]; face=m_pale('#8d8474','#cfc6b2','#efe8d6',.8)
    q=prim('sph',face,radius=.180,segments=32,ring_count=20); q.scale=(.88,.62,1.08); H.append(q); q=prim('sph',hair,radius=.188,segments=28,ring_count=16,location=(0,.040,.040)); q.scale=(.93,.66,1.06); H.append(q)
    H.append(put(prim('sph',hair,radius=.052,segments=14,ring_count=10),(0,.02,.258),(0,0,0),(.9,.9,1.25))); H.append(put(prim('tor',sash,major_radius=.040,minor_radius=.014),(0,.02,.212)))
    H.append(ribbon('band',[Vector((x,-.110*math.sqrt(max(0,1-(x/.175)**2))-.010,.085)) for x in [-.160+.032*i for i in range(11)]],[.018]*11,wt))
    for sd in (-1,1): H.append(put(prim('sph',m_plain('#1d1214',.9),radius=.046,segments=14,ring_count=8),(sd*.066,-.100,.005),(0,sd*.22,0),(1.15,.30,.72))); H.append(put(prim('sph',eye,radius=.024+.009*red,segments=10,ring_count=8),(sd*.066,-.116-.004*red,.002),(0,0,0),(1.3,.4,.70)))
    H.append(put(prim('sph',m_plain('#241314',.9),radius=.030,segments=12,ring_count=8),(0,-.106,-.095),(0,0,0),(.9+.3*red,.3,.40+1.3*red)))
    for i in range(5): x=-.13+.065*i; H.append(tube('hs',[(x,-.02,.12),(x*1.25,-.105,.03),(x*1.35,-.10,-.10-.03*(i%2))],[.012,.008,.002],hair,5)) if i in (0,4) else None
    g=group(H,hd,(nod,til,0),(1,1-.35*crm,1-.10*crm)); O.append(g)
    # 조종대와 실 다섯 가닥. 실은 처음에 늘어져 있다가 당겨지고, 닿은 뒤 하나씩 끊긴다
    B0=12.3; t=(f-B0)/16; br,ba=P['br'],P['ba']; yaw=0
    if t>0: # 놓친 조종대는 튀어 올랐다 떨어져 한 번 튄다
        z=br.z+1.5*t-.5*17*t*t; tl=(1.5+math.sqrt(1.5**2+2*17*(br.z-.06)))/17; w=max(0,t-tl); z=.06+abs(math.sin(min(math.pi,w*16)))*.10*(w*16<math.pi) if t>=tl else z; ba=math.pi*min(t,tl)/tl+.10*math.sin(min(math.pi,w*16))*(w*16<math.pi); br=Vector((br.x+.10*min(t,tl),br.y-.55*min(t,tl)/tl,z-.10*lim)); yaw=.35*min(1,t/tl)
    ap=eo(ramp(f,0,2.2)); bx=Vector((math.cos(ba)*math.cos(yaw),math.sin(yaw)*math.cos(ba),math.sin(ba)))*.56*max(.05,ap); BR=[tube('bar',[br-bx,br-bx*.5,br,br+bx*.5,br+bx],[.034,.044,.050,.044,.034],wood,14)]
    for u in (-.94,-.5,0,.5,.94): BR.append(put(prim('tor',sash if u else m_steel('#1a1714','#5c5448','#a89c84',rust=.4,rough=.5),major_radius=.046,minor_radius=.014),br+bx*u,(0,math.pi/2-ba,yaw)))
    AT=[(-.94,P['whl'],0.0,0),(.94,P['whr'],.5,1),(0,hd+Vector((math.sin(til)*.26,.02,math.cos(til)*.29)),.25,2),(-.5,ch+up*.12+Vector((-.19,.05,0)),1.0,3),(.5,ch+up*.12+Vector((.19,.05,0)),.75,4)]
    for u,e,dl,i in AT:
        s=br+bx*u; fs=11.6+dl*1.5; sl=1-eo(ramp(f,.8+.25*i,3.4+.2*i),2)
        if f<fs: # 늘어진 실은 땅까지 처져 물결친다
            Lp=[s.lerp(e,w)+Vector((sl*.16*math.sin(w*9+i*2),-.02,-sl*.34*math.sin(w*math.pi))) for w in [j/11 for j in range(12)]]; [setattr(q,'z',max(.02,q.z)) for q in Lp]; O.append(tube('th',Lp,.0155+.009*red,tm,6))
        elif f<fs+5: # 끊긴 두 끝: 위는 조종대 쪽으로 말려 올라가고 아래는 힘없이 떨어진다
            w=(f-fs)/5; l=.62*(1-w)**1.2; 
            if l>.05: O.append(tube('tu',[s+Vector((.09*math.sin(j*1.3+f*2+i)*j/7,0,-l*j/7+.10*w*math.sin(j))) for j in range(8)],[.0155*(1-j/9) for j in range(8)],tm,6))
            l2=.50*(1-w); T_=[e+Vector((.07*math.sin(j*1.1+i+f)*j/7,-.02*j/7,l2*(1-w*1.6)*j/7)) for j in range(8)]; [setattr(q,'z',max(.02,q.z)) for q in T_]; O.append(tube('tl',T_,[.0155*(1-j/9) for j in range(8)],tm,6)) if l2>.05 else None
    if f>=10: # 후려친 자리에서 젖은 종잇조각과 흙이 튄다
        def scrap(at_,s,mat,seed,rot=0,flat=1): q=prim('cube',mat,size=1); return put(q,at_,(rot*1.1+seed,rot*.8,seed*1.3),(s*1.5,s*1.1,.010))
        for x,y,sd in ((-.78,-.52,3),(.80,-.46,8)): at((x,y,0),chunks,f,10,7,31+sd,hd_,size=(.035,.075),speed=(1.0,2.4),up=(1.8,3.8),src=.14,life=9,make=scrap); at((x,y,0),chunks,f,10,4,51+sd,m_stone('#101216','#2f333a','#6d737c'),size=(.025,.055),speed=(1.0,2.2),up=(1.6,3.2),src=.10,life=8)
    if lim>0:
        for o in O:
            if o and not o.parent: o.location.z-=.16*lim
def ring3(m,g2,r,w,t): # 넓적한 쇠테: 바깥에 눈금 돌기
    o=[lathe('rg',[(r-t,-w/2),(r,-w/2),(r+t*.4,-w*.2),(r+t*.4,w*.2),(r,w/2),(r-t,w/2),(r-t,-w/2)],m,64)]
    for k in range(8): a=k*math.pi/4; o.append(put(prim('cube',g2,size=1),(math.cos(a)*(r+t*.4),math.sin(a)*(r+t*.4),0),(0,0,a),(.030,.045,w*1.25)))
    return group(o)
def cores(f): # 최초명령 코어 오염체: 하얗게 빛나는 코어가 쇠테를 두르고 솟는다. 검은 모래가 받침을 타고 올라 코어를 덮으면 빛이 붉게 죽고, '콱' 닿는 순간 모래가 칼날처럼 터져 나온다. 모래가 무너지면 테가 떨어져 구르고 코어는 꺼진 채 남는다
    st=m_steel('#101216','#3d444a','#98a2a8',rust=.22,rough=.36); go=m_gold('#22160a','#77592a','#dcb86a',.30); bs=bsand('#020203','#09090d','#262835'); bs2=bsand('#030305','#0e0e14','#3c4052'); up=eo(ramp(f,.2,5.2),2.4); fall=ei(ramp(f,19,23))
    bad=sm(ramp(f,5.4,8.8)); hot=ramp(f,7.0,9.6)*(1-ramp(f,12.4,16.0)); qk=quake(f,.05); jit=.018*math.sin(f*9)*ramp(f,7,9)*(f<10); F1=11.6; O=[]
    CZ=1.12; z0=-(1-up)*1.9; c0=Vector((jit,0,CZ+z0))
    # 받침: 세 발 달린 짧은 기둥
    B=[lathe('ped',[(.0,0),(.30,0),(.30,.07),(.22,.10),(.13,.20),(.10,.40),(.12,.50),(.20,.58),(.23,.64),(.17,.66),(.0,.62)],st,40)]
    for k in range(3): a=-math.pi/2+k*2.094; B.append(tube('leg',spline([(math.cos(a)*.10,math.sin(a)*.10,.42),(math.cos(a)*.34,math.sin(a)*.34,.30),(math.cos(a)*.44,math.sin(a)*.44,.02)],12),lr_([.040,.050,.036],12),go,10)); B.append(put(prim('sph',go,radius=.055,segments=14,ring_count=8),(math.cos(a)*.45,math.sin(a)*.45,.03),(0,0,0),(1.2,1.2,.7)))
    group(B,(0,0,z0-.55*fall),(0,qk*.8,.25))
    # 코어: 속이 비치는 상아빛 공. 물들면 검붉은 금이 간다
    w=hexmix('#f4ecd8','#e0251c',bad); em=m_emit(w,(1.5*(1-bad)*up+2.6*hot+.05),hexmix('#c9bfa6','#2c0a0b',bad)); sh=m_plain(hexmix('#d8cfb8','#0d0b10',ramp(f,6,9.4)),.32)
    zc=0; sp=0
    if f>=F1: t=(f-F1)/16; zc=max(-(CZ-.74),1.0*t-.5*20*t*t); sp=min(1,t*3)  # 터진 뒤 코어는 받침 위로 내려앉는다
    cp=c0+Vector((0,0,zc-.55*fall)); q=prim('sph',em,radius=.205,segments=32,ring_count=20,location=cp); O.append(q); n=9
    for i in range(n): # 겉껍질: 오각 판 사이로 속 빛이 샌다
        a=i*2.399; z=1-2*(i+.5)/n; r=math.sqrt(1-z*z); d=Vector((math.cos(a)*r,math.sin(a)*r,z)); s=prim('cyl',sh,vertices=5,radius=.118,depth=.05); s.rotation_mode='QUATERNION'; s.rotation_quaternion=d.to_track_quat('Z','Y'); s.location=cp+d*(.205+.05*hot)
    # 쇠테 셋: 저마다 다른 축으로 돌다가 모래에 걸려 멎고, 터질 때 튕겨 나가 떨어진다
    for i,(r,wd,ax,ay,v) in enumerate([(.36,.075,1.15,.30,.34),(.455,.070,.35,-.95,-.26),(.55,.085,1.45,-.15,.18)]):
        sp_=v*(f-9*0)*(1-.0) if f<6 else v*6+v*3.2*(1-math.exp(-(f-6)*.45)); g=ring3((st,go,st)[i],(go,st,go)[i],r*(.35+.65*eo(ramp(f,1+i*.5,4.6+i*.5))),wd,.030); g.rotation_mode='QUATERNION'; Q=Euler((ax,ay,0)).to_quaternion()@Quaternion((1,0,0),sp_*1.6)
        if f<10.4: g.location=c0; g.rotation_quaternion=Q; continue
        t=(f-10.4)/16; vx=((-2.1,.35),(1.95,.25),(.55,-1.3))[i]; vz=(1.5,1.0,2.0)[i]; gv=21; rest=.05+.03*i; z1=c0.z; tl=(vz+math.sqrt(vz*vz+2*gv*(z1-rest)))/gv; u=min(t,tl); w_=max(0,t-tl); L_=Euler((.10*(1-min(1,w_*4)),.12*math.cos(w_*30)*math.exp(-w_*9),.6*i)).to_quaternion()
        g.location=(c0.x+vx[0]*u*.8+vx[0]*.10*(1-math.exp(-w_*6)),c0.y+vx[1]*u*.8,(z1+vz*u-.5*gv*u*u if t<tl else rest+abs(math.sin(min(math.pi,w_*22)))*.05*(w_*22<math.pi))-.5*fall); k=min(1,u/tl); g.rotation_quaternion=Q.slerp(Quaternion((1,0,0),6.0*k*(1 if i%2 else -1))@Q,1).slerp(L_,sm(max(0,(k-.55)/.45)))
    # 검은 모래: 바닥에 번지고, 받침을 휘감아 오르고, 닿는 순간 사방으로 칼날이 된다
    pr=.84*eo(ramp(f,1.2,7.5),1.6)+.10*eo(ramp(f,9.4,10.4)); gone=ei(ramp(f,17.6,23),1.4)
    if pr>.05: o=puddle(bs,pr*(1-.75*gone),.085*(1-gone)+.01,3.1,.22); displace(o,.05,6,4)
    for i in range(4): # 기어오르는 줄기
        a0=i*1.571+.5; g=eo(ramp(f,2.4+.4*i,8.2+.3*i),1.5)*(1-ei(ramp(f,12.0,15.5))); 
        if g>.04: grow('cl',[(math.cos(a0+h*1.9)*rr,math.sin(a0+h*1.9)*rr,z+z0*(z>.1)) for h,rr,z in [(0,.62,-.02),(.35,.36,.10),(.8,.21,.42),(1.3,.27,.80),(1.8,.30,1.08),(2.3,.20,1.36)]],.085,g,bs,i,n=56,tip=.014,power=.55,seg=12,lump=.35)
    blow=.12*ei(ramp(f,8.6,9.5))+.88*eo(ramp(f,9.5,10.25),2.6)
    rnd=random.Random(12); needle=[]
    for i in range(58): # 자석에 선 쇳가루처럼 곤두선 모래 가시: 곧고 가늘고 길이가 저마다 다르다. 위쪽 것은 코어에서, 아래쪽 것은 더미에서 뻗는다
        z=(i+.5)/58; a=i*2.399+rnd.uniform(-.2,.2); el=math.asin(min(.985,z**1.25)); hi=z>.42; d=Vector((math.cos(a)*math.cos(el),math.sin(a)*math.cos(el)*.78,math.sin(el))); o_=Vector((0,0,CZ-.16)) if hi else Vector((0,0,.06)); r0=.14 if hi else .16
        ln=(rnd.uniform(.42,.82) if hi else rnd.uniform(.60,1.06))*(1.18 if i%5==0 else 1); dn=rnd.random(); s=(.16*ei(ramp(f,7.6+dn*.8,9.5))+.84*eo(ramp(f,9.45,10.1+.25*dn),2.6))*(1-ei(ramp(f,11.4+dn*3.0,13.6+dn*3.6),1.6))
        if s<=.04: continue
        b=o_+d*r0*.4; e_=b+d*ln*s; w0=(.060 if hi else .078)*(.6+.4*s)*rnd.uniform(.8,1.25); needle.append(tube('nd',[b,b.lerp(e_,.35),b.lerp(e_,.75),e_],[w0,w0*.66,w0*.26,.002],bs2 if i%3==0 else bs,7))
    if hot>.05: light('point',(c0.x,c0.y-.10,c0.z+.42),34*hot,(1,.09,.05),.12); light('point',(c0.x+.05,-.62,.34),9*hot,(1,.09,.05),.10)
    if f>=10: at((0,0,.25),chunks,f,10,12,77,bs2,size=(.030,.070),speed=(1.8,3.6),up=(2.2,4.6),src=.45,life=9)
    for i in range(3): # 무너진 칼날이 덩어리로 쏟아진다
        at((0,0,.5-.1*i),chunks,f,12.2+i*.9,9,91+i*7,bs,size=(.040,.095),speed=(.9,2.0),up=(.2,1.4),src=.75,life=7.5)
def hexmix(a,b,u): h=lambda s:[int(s[i:i+2],16) for i in (1,3,5)]; return '#%02x%02x%02x'%tuple(int(x+(y-x)*u) for x,y in zip(h(a),h(b)))
OBJ=dict(puppet=puppet,cores=cores)
