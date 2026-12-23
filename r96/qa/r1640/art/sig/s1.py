# 1~2부와 임시 그림 세 보스의 고유 스킬 입체 1. 이름마다 fn(f), f = 0..23, 닿는 순간 10
from kit import *
def root(f): # 뿌리의 문지기: 검은 뿌리가 땅을 뚫고 비스듬히 찌르고, 속의 붉은 진이 비친다
    b=m_root(hi='#6d584c',tip='#9a8070'); so=m_soil(); w=math.sin(f*.55); hot=ramp(f,7,10.5)*(1-ramp(f,13,17)); sap=m_emit('#d12835',.4+5.0*hot,'#3a0a0c')
    main=.16*eo(ramp(f,1,6),2)+.84*eo(ramp(f,7.5,10.2),3); sink=ei(ramp(f,17,23))*.4
    c=[(-.62,0,-.25),(-.48,.02,.18),(-.16,0,.62),(.08+.05*w,-.05,1.12),(.44+.07*w,-.05,1.62),(.88+.09*w,-.04,1.92-.10*ramp(f,11,16))]
    c=[(x,y,z-sink) for x,y,z in c]; grow('m',c,.30,main,b,3); P=spline(c,64)
    if main>.5:
        for i,(k,d,l) in enumerate([(14,(-.8,-.4,.5),.32),(22,(.9,-.3,.1),.30),(31,(-.9,-.2,.45),.28),(40,(.8,-.4,-.25),.25),(49,(-.6,-.3,.7),.20)]):
            if k<main*62: thorn(P[k],d,l*eo(ramp(f,8.5+i*.4,11+i*.4)),.05,b)
        for s in (0,1): # 갈라진 틈 속 붉은 진
            Q=[]; m=int(60*main)
            for i in range(4,m-4): r=.30*(1-i/max(1,m-1))**.8; a=.55*math.sin(i*.23+s*2.4)+(-.5 if s else .45); q=P[i]; Q.append((q[0]+math.sin(a)*r*.98,q[1]-math.cos(a)*r*1.0,q[2]+.10*r))
            n=len(Q); tube('sap',Q,[.004+.022*math.sin(math.pi*i/(n-1))**.7*(.55+.45*math.sin(i*.9+s)) for i in range(n)],sap,8)
    for i,(a,l,t0) in enumerate([(2.7,.85,3),(.45,.95,4),(3.75,.62,5),(5.4,.75,4.5),(1.6,.6,6)]):
        gg=eo(ramp(f,t0,10+i*.3),2)*(1-.6*ei(ramp(f,17,23))); ca,sa=math.cos(a),math.sin(a); grow('s%d'%i,[(ca*.1,sa*.1,-.2),(ca*.22,sa*.2,.36*l),(ca*.55,sa*.45,.58*l+.05*w),(ca*.88,sa*.7,.26*l),(ca*1.06,sa*.8,.02)],.125,gg,b,i+5,n=40,seg=12)
    for i in range(9):
        a=i*.698+.3; k=eo(ramp(f,1+i%3,8)); rock((math.cos(a)*(.34+.18*k),math.sin(a)*(.30+.16*k),.02+.10*k-sink*.5),.10+.05*(i%3),so,i,rot=k*.8,flat=.7)
    chunks(f,9.4,13,4,so,size=(.05,.11),speed=(1.2,2.6),up=(2.2,4.4))
def scythe(f): # 휴식 수확관: 검은 모래가 낫으로 일어서 내리찍고 무너진다
    m=M('sand'); v=coords(m); n=nz(m,v,46,3,.7); n2=nz(m,v,4,6,.6); c=m.ramp(n2,[(.3,hx('#07070d')),(.55,hx('#1d1c2a')),(.8,hx('#565d8c'))]); finish(m,c,.55,n,1.0,dist=.03,spec=.8); ice=m_emit('#8fb4ff',2.2)
    up=eo(ramp(f,1,6.5),2); sw=ei(ramp(f,7.4,10),2.2); fall=ei(ramp(f,17,23)); th=math.radians(-10-9*eo(ramp(f,5,7.4))+56*sw+2.2*math.sin(f*2.6)*math.exp(-max(0,f-10)*.6)*(f>=10)); N=26; C=[]
    for i in range(N): t=i/(N-1); C.append((-1.22*math.sin(t*1.40)/.985,1.52+.20*math.sin(math.pi*min(1,t*1.15))-.80*t**2.1,.20*(1-t)**.60*min(1,.42+t*5)+.003))
    def nrm(i): a,b=C[max(0,i-1)],C[min(N-1,i+1)]; dx,dz=b[0]-a[0],b[1]-a[1]; l=math.hypot(dx,dz); return -dz/l,dx/l
    U=[];L=[];E=[]
    for i,(x,z,w) in enumerate(C): nx,nz_=nrm(i); nx,nz_=(-nx,-nz_) if nz_<0 else (nx,nz_); U.append((x+nx*w*.8,z+nz_*w*.8)); L.append((x-nx*w,z-nz_*w)); E.append((x-nx*(w+.020+.012*(i%3==1)),z-nz_*(w+.020+.012*(i%3==1))))
    b=extr('b',U+L[::-1],.075,m,bev=.03); displace(b,.012,9,2); e=extr('e',L[2:]+[(2*a-c,2*b_-d) for (a,b_),(c,d) in zip(E[2:],L[2:])][::-1],.05,ice,bev=0)
    h=tube('h',spline([(.10,0,-.55),(.05,0,.1),(-.03,0,.75),(.02,0,1.35),(.02,0,1.64)],44),[.070+.010*math.sin(i*.8) for i in range(44)],m,14); displace(h,.022,7,4); o=[b,e,h]; o.append(prim('sph',m,radius=.13,location=(.0,0,1.50),segments=18,ring_count=12)); displace(o[-1],.05,5,6)
    for i,k in enumerate((8,20,31)): o.append(thorn((.03 if i%2 else -.01,0,.35+.36*i),((-1)**i,0,.55),.20,.035,m))
    group(o,(.66,.05,-1.95*(1-up)-1.0*fall),(.0,-th,0),.90)
    q=up*(1-.75*ramp(f,18,23)); displace(puddle(m,.70*q+.04,.10*q*(1-fall)+.01,3,wob=.34),.035*q,7,3+f*.1); displace(puddle(m,.36*q+.04,.20*q*(1-fall)+.01,8,wob=.3),.05*q,6,5)
    if f>=9.6: crown(m,.20+.04*(f-9.6),.62*eo(ramp(f,9.4,11.4))*(1-ei(ramp(f,12.5,17))),8,5,lean=.7,thick=.07); 
def dial(f): # 망각 묘지기: 낡은 시계판이 떨어져 꽂히며 조각난다
    st=m_stone('#24393a','#6d8a87','#d2e2da',dark=False); br=m_gold('#1f1a10','#7a6636','#e0c888'); ir=m_steel('#101416','#2c3a3e','#7f9a9c',rust=.1); em=m_emit('#a8fff0',2.8*(.35+.65*ramp(f,6,10))*(1-.6*ramp(f,14,20)),'#2a5a54'); r=random.Random(4); R=.80
    cuts=[0]; 
    for i in range(9): cuts.append(cuts[-1]+6.283/9*r.uniform(.72,1.28))
    k=6.283/cuts[-1]; cuts=[c*k for c in cuts]; mid=[(r.uniform(-.09,.09),r.uniform(-.09,.09)) for _ in range(10)]
    dr=ei(ramp(f,6.2,10),2.3); hov=eo(ramp(f,1,6),2); cz=1.30+.12*hov-(.92-.0)*dr; sh=.05*math.sin(f*2.7)*math.exp(-max(0,f-10)*.6)*(f>=10); base=(.10,-.10+.30*dr+sh,.18*(1-dr)); t=max(0,(f-10.4)/16)
    def spin(h): return h
    hand=[(f*.95 if f<10 else 9.5+.15*math.sin(f*2)*math.exp(-(f-10)*.4),.60,.034),(f*.16+.8 if f<10 else 2.4,.42,.05)]
    for i in range(9):
        a0,a1=cuts[i],cuts[i+1]; am=(a0+a1)/2; w=a1-a0; gp=.004+.006*(f>=10); P0=[(mid[0][0]*.25,mid[0][1]*.25)]
        def rad(a,q,j): return (math.sin(a)*q+j*math.cos(a),math.cos(a)*q-j*math.sin(a))
        e0=[rad(a0,q,(.035*math.sin(i*7+q*9))*(q>.1)*(q<.75)+gp) for q in (.22,.45,.66,R)]; e1=[rad(a1,q,(.035*math.sin(((i+1)%9)*7+q*9))*(q>.1)*(q<.75)-gp) for q in (.22,.45,.66,R)]
        arc=[(math.sin(a0+gp/R+(w-2*gp/R)*j/10)*R,math.cos(a0+gp/R+(w-2*gp/R)*j/10)*R) for j in range(1,10)]; o=[extr('w',P0+e0+arc+e1[::-1],.10,st,bev=.012)]
        rim=[(math.sin(a0+.01+(w-.02)*j/10),math.cos(a0+.01+(w-.02)*j/10)) for j in range(11)]; o.append(extr('r',[(x*(R+.03),z*(R+.03)) for x,z in rim]+[(x*(R-.085),z*(R-.085)) for x,z in rim][::-1],.17,br,bev=.014)); o.append(extr('r2',[(x*.40,z*.40) for x,z in rim]+[(x*.375,z*.375) for x,z in rim][::-1],.115,br,bev=0))
        for hnum in range(12):
            an=hnum*6.283/12+.05
            if a0<=an<a1:
                nb=(3,1,2,3,2,1,2,3,3,2,1,2)[hnum]
                for q in range(nb): d=(q-(nb-1)/2)*.055; bx=prim('cube',ir if hnum%3 else em,size=1,location=(math.sin(an)*.57+math.cos(an)*d,-.055,math.cos(an)*.57-math.sin(an)*d)); bx.scale=(.020,.03,.15); bx.rotation_euler=(0,an,0); o.append(bx)
        # 터진 뒤: 바깥으로 튀고 떨어진다
        sp=r.uniform(.55,1.05); vz=1.0+1.5*max(0,math.cos(am))*r.uniform(.6,1.1); u=max(0,t-(.0 if math.cos(am)>-.2 else .1)); dx=math.sin(am)*sp*(1-math.exp(-u*2.6))*.62; dz=vz*u-4.6*u*u; px,pz=math.sin(am)*.5,math.cos(am)*.5; zz=cz+pz*1.0+dz; floor=.10; lay=0
        if zz<floor: lay=min(1,(floor-zz)/.5); zz=floor
        g=group(o,(-px,0,-pz)); g2=group([g],(px+dx,-.25*u*(i%3-1)*1.4-.02,0),(0,0,0)); 
        g.location=(-px,0,-pz); piv=bpy.data.objects.new('p',None); bpy.context.scene.collection.objects.link(piv); g.parent=piv; piv.parent=None; put(piv,(px+dx+.0,-.30*u*(i%3-1)*1.3,zz),(base[0]+u*1.6*(1 if i%2 else -1)*.5+lay*1.1,base[1]*(1-0)+u*1.9*math.sin(am)*(.5+.3*(i%2)),base[2]+u*.6*(i%2-.5)))
        bpy.data.objects.remove(g2)
    if f<=16:
        o=[]; sc=1-.0*t
        for a,l,w in hand: h=extr('h',[(-w*.45,-.10),(-w,l*.45),(0,l),(w,l*.45),(w*.45,-.10)],.035,em,bev=.004); h.rotation_euler=(0,a,0); h.location=(0,-.10,0); o.append(h)
        c=prim('cyl',br,vertices=24,radius=.075,depth=.08,location=(0,-.10,0)); c.rotation_euler=(math.pi/2,0,0); o.append(c); zz=max(.12,cz+1.6*t-4.0*t*t); group(o,(0,-.1*t*3,zz),(base[0]+t*2.0,base[1]+t*1.2,base[2]))
def signal(f): # 파란불: 신호등 말뚝. 등 셋이 차례로 켜지고, 셋째에 땅에 박힌다
    ir=m_steel('#0c0e10','#2c3338','#77848c',rust=.25); bl=lambda on:m_emit('#3f9bff',3.0*on+.04,'#12283c'); wet=m_liquid('#05070a','#101b24','#345068',.05,scale=2.2); r=eo(ramp(f,0,3.5)); drop=ei(ramp(f,8,10),2); z=.24*(1-drop)-1.9*(1-r); sh=.03*math.sin(f*2.4)*math.exp(-max(0,f-10)*.5)*(f>=10); fall=ei(ramp(f,17,23)); o=[]
    o.append(tube('pole',[(0,0,-.60),(0,0,.05),(0,0,.4),(0,0,.75)],[.006,.10,.10,.10],ir,14)); box=prim('cube',ir,size=1,location=(0,0,1.18)); box.scale=(.48,.34,1.12); bevel(box,.05,3); o.append(box); cap=prim('cube',ir,size=1,location=(0,0,1.78)); cap.scale=(.62,.44,.07); bevel(cap,.02,2); o.append(cap)
    for i in range(3):
        zz=.84+i*.345; on=(ramp(f,1+i*3,2.2+i*3))*(1-ramp(f,13+i*1.6,15+i*1.6)); on=on*(1+.9*(f in(10,11))); l=prim('sph',bl(on),segments=24,ring_count=14,radius=.145,location=(0,-.16,zz)); l.scale=(1,.55,1); o.append(l); o.append(visor(.172,.24,ir,(0,-.15,zz)))
    for s in (-1,1):
        for k in range(2): o.append(thorn((s*.08,0,.12+.22*k),(s,0,-.35),.26,.04,ir))
    group(o,(SX,.16,z-.55*fall),(.0,sh+.08*(1-drop)*math.sin(f*.7)+.24*fall,-.10),1.0); puddle(wet,(.52+.36*eo(ramp(f,9.6,13)))*(1-.8*ramp(f,18,23))*eo(ramp(f,0,4)),.04,2,wob=.24)
    if f>=9.8:
        for q in crown(wet,.24+.05*(f-9.8),.62*eo(ramp(f,9.6,11.4))*(1-ei(ramp(f,12,16))),9,4,lean=.8,thick=.05,drops=6,dropv=(f-10)*.10,dropk=1-ramp(f,13,17)): q.location=(q.location[0]+SX*.86,q.location[1]+.10,q.location[2])
SX=.70 # 영웅이 웅덩이 한가운데 서도 말뚝이 몸에 가리지 않게 가장자리에 박는다
def bog(f): # 늪의 뿔악마 군주: 독수렁이 부풀다 터져 물관이 솟는다
    mu=m_liquid('#0e0f08','#2f3512','#8d982f',.08,emit='#6f7a1c',es=.14); u=eo(ramp(f,0,8),2); b=eo(ramp(f,9.4,12),2.4)*(1-ei(ramp(f,13.5,20.5))); puddle(mu,(.50+.34*u)*(1-.7*ramp(f,18,23)),.07,4,wob=.24)
    if f<10:
        for i,(x,y,r,t0) in enumerate([(0,0,.50,0),(-.42,.12,.24,2),(.40,-.10,.28,3.5),(.12,.34,.2,1),(-.16,-.34,.22,4)]): k=eo(ramp(f,t0,9.6),1.6)*(1+.05*math.sin(f*1.7+i)); q=prim('sph',mu,segments=28,ring_count=18,radius=r*k+.01,location=(x,y,r*k*.42)); q.scale=(1,1,.95+.1*math.sin(f*1.3+i)); displace(q,.05*r,3,i+f*.13)
    else: crown(mu,.36+.12*b+.028*(f-10),1.72*b,11,3,lean=.50,thick=.10,drops=8,dropv=(f-10)*.11,dropk=1.2*(1-ramp(f,14,19))); crown(mu,.18,1.15*b,6,8,lean=.25,thick=.08)
def blood(f): # 핏빛 수호로 추격자: 피 묻은 쇠장화 자국이 찍히고 피가 튄다
    bl=m_liquid('#1a0305','#5f0c13','#c4242e',.06); u=eo(ramp(f,0,6),2); hit=eo(ramp(f,9.4,11.6),2.6)*(1-ei(ramp(f,12.5,19.5))); q=1-.55*ramp(f,18,23)
    def sole(x,y,l,w,h):
        V=[(0,0,h)];Fc=[];sg=44
        for r in (.6,.92,1):
            for j in range(sg): a=6.283*j/sg; V.append((math.cos(a)*w*r*(1+.05*math.sin(a*6+x*9)),math.sin(a)*l*r,h*(1-r**5)))
        for j in range(sg): Fc.append((0,1+j,1+(j+1)%sg))
        for i in range(2):
            for j in range(sg): Fc.append((1+i*sg+j,1+(i+1)*sg+j,1+(i+1)*sg+(j+1)%sg,1+i*sg+(j+1)%sg))
        o=subsurf(obj('sole',V,Fc,bl)); o.location=(x,y,0.005); return o
    sw=ramp(f,5,9.3)*(1-ramp(f,9.6,11)); wo=1+.045*math.sin(f*2.4)*sw # 고인 피가 부풀며 떤다
    if u*q>.05:
        a=[sole(0,.36,.52*u*q*wo,.31*u*q*(2-wo),.05+.11*sw),sole(.02,-.52,.25*u*q*(2-wo),.23*u*q*wo,.05+.09*sw)]
        for i in range(4): a.append(sole(-.0,.02-.11*i+.04,.035*q,.20*u*q,.055+.05*sw))
        for i in range(7): # 표면에서 핏방울이 하나씩 떠오른다
            t=ramp(f,4.6+i*.55,9.6+i*.1)
            if 0<t<1: x,y=.20*math.sin(i*2.4),.36+.34*math.cos(i*1.9) if i%3 else -.52+.12*math.cos(i); c=prim('sph',bl,radius=(.034+.014*(i%3))*math.sin(min(1,t*3)*1.57),location=(x,y,.10+.62*t*t),segments=12,ring_count=8); c.scale=(1,1,1.25); a.append(c)
        group(a,(0,0,0),(0,0,-.5),1.06)
    if f>=9.5: crown(bl,.26+.032*(f-9.5),1.62*hit,10,6,lean=.55,thick=.07,drops=9,dropv=(f-10)*.13,dropk=1.15*(1-ramp(f,14,19)))
def sword(f): # 첫 동료의 악마잔영: 부러진 대검이 다시 떨어져 꽂힌다
    st=m_steel('#141220','#3c3850','#8f88b4',rust=.15,rough=.30); gr=m_root(hi='#4c3c36',tip='#6a5548'); em=m_emit('#9a6aff',1.6+2.4*ramp(f,7,10)*(1-ramp(f,13,18))); so=m_soil('#070607','#161214','#2e2729')
    u=ramp(f,7.4,10); z=(.20-.0)*(1-ei(u,2.2))-.34*ei(u,2.2)+.10*math.sin(min(f,7.4)*.55)*(1-u); tilt=.20-.08*u; sh=.06*math.sin(f*2.9)*math.exp(-max(0,f-10)*.55)*(f>=10); fall=ei(ramp(f,18,23)); w=.25
    bl=[(-w,1.40),(-w,.86),(-w*.74,.80),(-w*.97,.72),(-w*.88,.20),(0,-.16),(w*.88,.20),(w*.95,.50),(w*.68,.57),(w*.98,.66),(w,1.40)]; o=[extr('bl',bl,.10,st,bev=.026)]; o.append(extr('gl',[(-.034,1.32),(-.026,.4),(0,.14),(.026,.4),(.034,1.32)],.115,em,bev=0))
    o.append(extr('gd',[(-.56,1.47),(-.66,1.36),(-.36,1.34),(.36,1.34),(.66,1.36),(.56,1.47),(.30,1.52),(-.30,1.52)],.17,st,bev=.028)); o.append(tube('hn',[(0,0,1.50),(0,0,1.70),(0,0,1.90)],[.062,.070,.055],gr,12)); o.append(prim('sph',st,radius=.095,location=(0,0,1.95),segments=16,ring_count=10)); 
    for s in (-1,1): o.append(thorn((s*.60,0,1.42),(s,0,-.5),.20,.045,st))
    group(o,(-.02,0,z-.5*fall),(.10,-tilt+sh,.32),1.0)
    for i in range(8): a=i*.785+.2; k=eo(ramp(f,9.4,11.5)); rock((math.cos(a)*(.24+.22*k),math.sin(a)*(.22+.20*k),.0+.10*k-.2*fall),(.09+.045*(i%3))*k+.001,so,i,rot=k,flat=.7) if k>.05 else None
    chunks(f,9.6,12,3,so,size=(.05,.10),speed=(1.2,2.5),up=(2.0,4.2))
def quill(f): # 숨이 끊긴 전령의 그림자: 마지막 편지 위에 검은 깃펜이 꽂히고 잉크가 튄다
    pa=m_pale('#6a5a44','#b8a582','#e2d3b0',.8); ink=m_liquid('#05050c','#17172c','#5a5aa4',.06); wx=m_plain('#8f1a20',.35,spec=.6); fe=m_plain('#08080f',.42,spec=.55); st=m_gold(); u=eo(ramp(f,0,6),2); d=ei(ramp(f,7.4,10),2.2); z=.42*(1-d)+.06*math.sin(min(f,7.4)*.6)*(1-d); fall=ei(ramp(f,17,23)); hit=eo(ramp(f,9.5,11.8),2.5)*(1-ei(ramp(f,12.5,19)))
    n=22; W=.72; V=[];Fc=[]
    for i in range(n+1):
        t=(i/n-.5); L=1.70; op=u; y=t*L*op; zz=.05+.34*(1-op)*math.cos(t*9)*.6+.18*(abs(t)*2)**3*(1-.35*math.sin(f*.5))*(1-.4*op)
        for s in (-1,1): V.append((s*W*.5,y,zz))
    for i in range(n): Fc.append((2*i,2*i+1,2*i+3,2*i+2))
    p=obj('pap',V,Fc,pa); sm=p.modifiers.new('so','SOLIDIFY'); sm.thickness=.018; L=[p]
    for i in range(6): q=prim('cube',ink,size=1,location=(.0-.04*(i%2),.56-.20*i,.085)); q.scale=((.48-.1*(i%3))*u+.01,.030,.006); L.append(q)
    L.append(prim('cyl',wx,vertices=20,radius=.115,depth=.05,location=(.18,-.68*u,.12))); group(L,(0,0,-.1*fall),(0,0,-.42),1.0)
    o=[tube('sh',spline([(0,0,0),(.03,0,.5),(.10,0,1.1),(.26,0,1.80)],30),[.014+.034*min(1,i/6) if i<6 else .046-.028*(i/30) for i in range(30)],fe,10)]; o.append(tube('nib',[(0,0,-.10),(0,0,.12),(.004,0,.22)],[.003,.05,.045],st,10))
    for s in (-1,1):
        c=spline([(.05,0,.60),(.10,0,1.05),(.18,0,1.48),(.28,0,1.88)],18); wd=[.02,.16,.24,.29,.33,.35,.36,.36,.35,.34,.31,.28,.25,.21,.17,.12,.07,.01]; V=[];Fc=[]
        for i,(q,wi) in enumerate(zip(c,wd)): wi=wi*(1 if s>0 else .74)*(1-.24*(i%4==2)); V+= [tuple(q),(q[0]+s*wi*.66,q[1]-.02,q[2]+wi*.50)]
        for i in range(17): Fc.append((2*i,2*i+1,2*i+3,2*i+2))
        v=obj('v',V,Fc,fe); sm=v.modifiers.new('so','SOLIDIFY'); sm.thickness=.024; o.append(v)
    group(o,(0,0,z+.05-.5*fall),(.05,-.10-.16*(1-d)+.05*math.sin(f*2.7)*math.exp(-max(0,f-10)*.5)*(f>=10),.2),.98)
    if f>=9.6: crown(ink,.18+.036*(f-9.6),1.15*hit,9,5,lean=.8,thick=.06,drops=7,dropv=(f-10)*.13,dropk=1.1*(1-ramp(f,14,19)))
OBJ={k:globals()[k] for k in ('root','scythe','dial','signal','bog','blood','sword','quill')}
