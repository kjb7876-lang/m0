# R1648 작은 화면에서 덜 읽히던 여섯을 다시: 무너지는 탑시계 · 거울 조각 · 모래 낫 · 떠오르는 기둥 · 역주행 차 · 인과 고리
# 잘게 부수지 않는다. 큰 덩어리 서너 개가 제 모양을 지닌 채 넘어지고, 떠오르고, 꽂힌다
from b6 import *
from mathutils import Matrix
import s1,s3,s4,s5,s6,s7
from b3 import club2
RY=lambda a:Matrix.Rotation(a,3,'Y')
def lean(p,at_,a,dz=0.0): # 덩어리 p 를 모서리 at_ 를 축으로 화면 안에서 a 만큼 기울인다
    e,ce,_=p; P=Vector(at_); e.location=P+RY(a)@(ce-P)+Vector((0,0,dz)); e.rotation_euler=(0,a,0)
def tip(p,f,f0,f1,at_,a1,v,rest,lay,g=30.0,pw=2.0,dz=0.0,wob=.10,hop=.07):
    """덩어리 p 가 모서리 at_ 를 축으로 a1 까지 기울다(f0~f1) 미끄러져, 속도 v 로 떨어져 lay 각으로 눕는다. 닿는 칸을 돌려준다"""
    e,ce,_=p; P=Vector(at_); u=ei(ramp(f,f0,f1),pw); a=a1*u; c1=P+RY(a1)@(ce-P); v=Vector(v); tl=(v.z+math.sqrt(max(0,v.z*v.z+2*g*max(0,c1.z-rest))))/g
    if f<=f1: c=P+RY(a)@(ce-P)
    else:
        t=(f-f1)/16; q=min(t,tl); c=c1+Vector((v.x*q,v.y*q,v.z*q-.5*g*q*q)); a=a1+(lay-a1)*q/tl
        if t>tl: w=t-tl; k=1-math.exp(-w*8); c.x+=v.x*.05*k; c.z=rest+hop*abs(math.sin(w*14))*math.exp(-w*9); a=lay+wob*math.sin(w*18)*math.exp(-w*8)
    e.location=c+Vector((0,0,dz)); e.rotation_euler=(0,a,0); return f1+tl*16
def clocktower2(f): # 58 무너지는 탑시계: 지붕이 통째로 왼쪽으로 미끄러져 곤두박질치고, 시계 방은 얼굴을 보인 채 오른쪽으로 넘어가 처박힌다. 밑층은 둘로 갈라진다
    F0=9.2
    if f<F0: return s7.clocktower(f)
    st=m_stone('#0a0b0f','#2c2d33','#686a72'); O=made(s7.clocktower,F0); B=[o for o in O if named([o],'dr')][0]; R=[o for o in O if named([o],'rf')][0]; M_=[o for o in O if o not in (B,R)][0]
    dimall((1.25 if int(f*2)%3 else .55) if 11<=f<13.6 else 1.0 if f<11 else max(.20,1-.8*ramp(f,13.6,17))); dz=-1.1*ei(ramp(f,19,23))
    rf=whole([R]); bx=whole([M_]); hv=halves([B],(.05,0,.3),(1,0,.24),st)
    l1=tip(rf,f,F0,10.9,(-.37,0,1.22),-.60,(-2.4,-.30,-1.6),.32,-1.71,dz=dz); l2=tip(bx,f,10.2,11.7,(.30,0,.55),.70,(3.3,-.30,-1.4),.33,1.47,dz=dz)
    u=ei(ramp(f,11.7,13.8),1.6); lean(hv[0],(.38,0,0),.16*u,dz); lean(hv[1],(-.38,0,0),-.27*u,dz)
    at((.86,-.05,0),chunks,f,l2,8,8,st,size=(.035,.08),speed=(1.0,2.2),up=(1.4,3.0),src=.3); at((-.80,-.05,0),chunks,f,l1,8,13,st,size=(.035,.08),speed=(1.0,2.2),up=(1.4,3.0),src=.3)
def mglass(k=1.0,C=('#141c1c','#33443f','#8fa69d','#f4fffa','#a3b8b0','#3d504a')): # 어두운 거울 유리: 비스듬한 빛줄기가 한 줄 지나가 면이 읽힌다
    m=M('gl'); v=coords(m); s=m.node('ShaderNodeSeparateXYZ'); m.link(v,s.inputs[0]); n=nz(m,v,2.2,4,.5,.5); add=lambda a,b:m.math('ADD',a,b); mul=lambda a,b:m.math('MULTIPLY',a,b)
    u=m.math('FRACT',add(add(mul(s.outputs['Z'],.62),mul(s.outputs['X'],1.25)),add(mul(n,.42),.18))); c=m.ramp(u,[(.0,hx(C[0])),(.34,hx(C[1])),(.46,hx(C[2])),(.53,hx(C[3])),(.60,hx(C[4])),(.72,hx(C[5])),(1.0,hx(C[0]))])
    m.link(c,m.b.inputs['Base Color']); m.link(c,m.b.inputs['Emission Color']); m.b.inputs['Emission Strength'].default_value=.30*k; m.b.inputs['Roughness'].default_value=.12; m.b.inputs['Metallic'].default_value=.55; return m
MS=[(-.06,.10,1.70,.25,-.05,0.0,-11),(-.58,.0,1.22,.195,-.30,1.2,-52),(.50,-.02,1.44,.215,.26,.8,42),(-.32,-.26,1.00,.165,-.18,2.0,-38),(.22,-.30,.92,.155,.14,2.6,15),(.86,.08,.94,.165,.44,2.2,58)]
def mirror2(f): # 질투: 솟은 거울 여섯 조각이 저마다 뽑혀 올라 돌며 날끝을 한가운데로 겨누고, 차례로 내리꽂힌다
    gl=mglass(1+1.0*ramp(f,8,10)*(1-ramp(f,15.5,19))); dk=m_plain('#04100e',.5); so=m_soil(); B_=.38; fall=ei(ramp(f,18.5,23))
    for i,(x,y,h,w,ti,dl,ph) in enumerate(MS):
        g=eo(ramp(f,.1+dl*.6,6.4+dl*.4),1.6)*.66+.34*eo(ramp(f,7.2+dl*.4,10+dl*.3),3)
        if g<.03: continue
        j_=(2,0,3,1,5,4)[i]; fs=12.8+.18*j_; ed=m_emit('#a8f4dc',(1.4*ramp(f,7,10)+.35)*(1-.85*ramp(f,16,20))+2.6*math.exp(-abs(f-fs-.9)*1.1)*(f>fs-1),'#2c5a50')
        L=[(-w*.70,-B_*.62),(-w*.80,-.02),(-w*.86,h*.40),(-w*1.02,h*.58),(-w*.36,h*.86),(w*.10,h),(w*.60,h*.66),(w*.80,h*.44),(w*1.0,h*.20),(w*.72,-B_*.30),(w*.30,-B_)]; o=[extr('m',L,.055,gl,smooth=False,bev=.012),extr('e',[(a*1.07,b*1.016) for a,b in L],.026,ed,bev=0)]; ck=eo(ramp(f,9.6+dl*.2,12)); ln=h+B_; ce=(0,0,(h-B_)/2)
        if ck>0:
            for q in range(5): a=q*1.257+i; o.append(tube('ck',[(math.cos(a)*w*.9*ck*s+.03*math.sin(s*9+q),-.036,h*.45+math.sin(a)*h*.40*ck*s+.03*math.cos(s*7+q)) for s in (0,.25,.5,.75,1)],[.013,.011,.009,.006,.003],dk,6))
        k=abs(ph)/64; u=sm(ramp(f,10.0+.20*j_,11.9+.20*j_)); p=math.radians(ph); c0=Vector((x,y,-(h+.1)*(1-g)))+RY(ti)@Vector(ce); a1=p+(math.pi if ph>=0 else -math.pi); tx=math.sin(p)*.18; v=ei(ramp(f,fs,fs+.95),2.2); D=(.40-.10*k)+ln/2+.14*sm(ramp(f,12.0,fs)); D=D+(ln/2-.30-D)*v
        hang=Vector((tx+math.sin(p)*D,y*.8-.04,math.cos(p)*D)); c=c0.lerp(hang,u); c.z+=.34*math.sin(math.pi*u); w_=max(0,f-fs-.95); qv=.06*math.sin(w_*3.4)*math.exp(-w_*.7)*(v>=1); sg=1 if x>0 else -1
        c.z-=.75*fall; e=group(o,tuple(-Vector(ce))); n=node(e); put(n,c,(.06*(1-u),ti+(a1-ti)*u+qv,.25*(1-u)*(1 if x<0 else -1)),1)
        fb=fs+1.95
        if f>fb: # 부러진 위쪽 절반
            bpy.context.view_layer.update(); ax=n.matrix_world.to_3x3()@Vector((0,0,-1)); mid=n.matrix_world.translation; hv=halves([n],mid+ax*.06*((i*7)%3-1),ax+Vector((.25*(1 if i%2 else -1),0,0)),gl); t=(f-fb)/16; sd=1 if ph>=0 else -1
            if hv[0]: fly(hv[0],t,(sd*(.55+.012*abs(ph)),-.35,.9),(.6,sd*3.4,.4),g=20,rest=.05,lay=(1.15,sd*(1.2+.1*i),.3*sd),bounce=.25); hv[0][0].location.z-=.75*fall
        if f>=fs+.9: at((tx*.6,y*.5-.05,0),chunks,f,fs+.9,3,i+3,so,size=(.03,.06),speed=(.9,1.8),up=(1.4,2.8),src=.12,life=8)
MJ=[(12,.10,-.06),(58,-.08,.07),(104,.07,-.09),(156,-.06,.08),(205,.09,-.05),(262,-.07,.10),(318,.06,-.08)] # 금이 간 자리(도, 안쪽·바깥쪽 흔들림)
def mirror3(f): # 질투: 어두운 테의 선 거울에 제 것이 아닌 그림자가 다가오고, 한가운데부터 금이 가 유리가 큰 조각 일곱으로 튀어 나온다. 조각은 날끝을 아래로 돌려 꽂히고 빈 테는 둘로 갈라져 넘어진다
    RX,RZ,CZ=.52,.80,1.14; up=eo(ramp(f,.3,6.0),2); dz=-2.35*(1-up)-1.0*ei(ramp(f,19.5,23)); fr=m_steel('#120d08','#54432c','#b39a68',rust=.30,rough=.42); gl=mglass(1.25+.9*ramp(f,7,10)*(1-ramp(f,15.5,19)),('#1a2a25','#3f5c52','#9cc0b0','#f6fffa','#b2d0c2','#4c6c60')); bk=m_plain('#0a1110',.8); N=len(MJ); P0=(.04,CZ+.17)
    E=lambda a,k=1.0:(RX*k*math.cos(a),CZ+RZ*k*math.sin(a))
    # 테: 굵기가 물결치는 타원, 꼭대기 장식, 굽은 다리 둘
    O=[tube('fr',[Vector((*E(2*math.pi*i/60)[:1],0,E(2*math.pi*i/60)[1])) for i in range(62)],[.074+.014*math.cos(12*2*math.pi*i/60) for i in range(62)],fr,12)]
    for x,d,l,r in ((0,(0,0,1),.34,.075),(-.13,(-.75,0,.8),.26,.06),(.13,(.75,0,.8),.26,.06)): O.append(thorn((x,0,CZ+RZ+.03),d,l,r,fr))
    for a in (24,156,214,326): e=E(math.radians(a),1.03); O.append(thorn((e[0],0,e[1]),(math.cos(math.radians(a)),0,math.sin(math.radians(a))+.25),.20,.055,fr))
    for sg in (-1,1): O.append(tube('lg',spline([(sg*.10,0,CZ-RZ-.02),(sg*.30,-.02,.24),(sg*.46,-.06,.10),(sg*.60,-.08,.03)],16),[.062-.018*i/15 for i in range(16)],fr,10))
    B=[]
    for a,j1,j2 in MJ: a=math.radians(a); B.append([P0]+[((1-k)*P0[0]+k*E(a+j,.97)[0],(1-k)*P0[1]+k*E(a+j,.97)[1]) for k,j in ((.34,j1),(.68,j2))]+[E(a,.97)])
    ex=f>=9.6; ed=m_emit('#b4f6de',(.4+1.7*ramp(f,7,10))*(1-.85*ramp(f,16,20)),'#2c5a50')
    if not ex: # 아직 한 장: 다가오는 그림자와 번지는 금
        O.append(extr('gl',[E(2*math.pi*i/48,.97) for i in range(48)],.03,gl,bev=0)); O[-1].location=(0,0,0)
        sh=sm(ramp(f,3.0,8.6)); k=.62+.62*sh; zc=CZ-.34-.24*sh
        if sh>0:
            S=[(-.44,-.70),(-.42,-.08),(-.27,.09),(-.09,.15),(-.10,.24),(-.135,.36),(-.10,.50),(0,.56),(.10,.50),(.135,.36),(.10,.24),(.09,.15),(.27,.09),(.42,-.08),(.44,-.70)]; q=[]
            for (x0,z0),(x1,z1) in zip(S,S[1:]+S[:1]):
                for t in range(8): x,z=(x0+(x1-x0)*t/8)*k,zc+(z0+(z1-z0)*t/8)*k; d=math.hypot(x/(RX*.90),(z-CZ)/(RZ*.90)); q.append((x/max(1,d),CZ+(z-CZ)/max(1,d)))
            O.append(extr('sh',q,.012,m_plain('#040908',.9),bev=0)); O[-1].location=(0,-.024,0)
            for sg in (-1,1): e=prim('sph',m_emit('#4dffa8',2.6*ramp(f,5.0,7)+.01,'#040908'),radius=.040*k,location=(sg*.062*k,-.040,zc+.375*k),segments=14,ring_count=8); e.scale=(1.25,.4,.50); e.rotation_euler=(0,sg*.40,0); O.append(e)
        ck=eo(ramp(f,6.8,9.4),1.6)
        if ck>0:
            for L in B:
                n=max(2,int(1+ck*3.99)); O.append(tube('ck',[Vector((x,-.034,z)) for x,z in L[:n]],[.017,.013,.010,.006][:n],ed,6))
    F0=13.0
    if f<F0: group(O,(0,0,dz))
    else: # 빈 테가 둘로 갈라져 양쪽으로 넘어진다
        hv=halves(O,(.02,0,CZ),(1,0,.16),bk); u=ei(ramp(f,F0,17.0),1.8); w=math.exp(-max(0,f-17)*.9)*math.sin(max(0,f-17)*3)*.06
        for p,sg in ((hv[0],1),(hv[1],-1)): 
            if p: e,ce,_=p; P=Vector((sg*.40,0,.04)); R=Matrix.Rotation(-(1.30*u-w),3,'X')@RY(sg*.44*u); e.location=P+R@(ce-P)+Vector((0,0,dz)); e.rotation_euler=R.to_euler()
    if not ex: return
    GX=(1.00,.56,.10,-.46,-1.00,-.40,.44); GY=(-.04,-.24,-.02,-.22,-.04,-.62,-.66); LE=(.40,.10,-.06,-.16,-.42,.30,-.35); LY=(0,0,0,0,0,1.22,1.16); JG=((.97,.90,.74),(.76,.93,.97),(.97,.88,.72),(.74,.90,.97),(.97,.92,.73),(.75,.92,.97),(.97,.90,.76))
    for i in range(N):
        a0,a1=MJ[i][0],MJ[(i+1)%N][0]+(360 if i==N-1 else 0); A=[E(math.radians(a0+(a1-a0)*q),k) for q,k in zip((0,.5,1),JG[i])]; L=B[i][:3]+A+B[(i+1)%N][:3][::-1][:-1]; ph=math.radians((a0+a1)/2); cx=sum(x for x,_ in L)/len(L); cz=sum(z for _,z in L)/len(L)
        r=ph-math.pi/2; r=(r+math.pi)%(2*math.pi)-math.pi; cr,sr=math.cos(r),math.sin(r); L=[((x-cx)*cr+(z-cz)*sr,-(x-cx)*sr+(z-cz)*cr) for x,z in L] # 날끝이 아래로 오게 세운 제 모양
        n=node(group([extr('m',L,.05,gl,smooth=False,bev=.010),put(extr('e',[(x*1.08,z*1.06) for x,z in L],.022,ed,bev=0),(0,.012,0))])); j=(2,4,0,5,1,6,3)[i]; b0=9.6+.05*j; b1=12.0+.22*j; b2=b1+.95; u=eo(ramp(f,b0,b1),2.0); w_=sm(ramp(f,b0,b1)); v=ei(ramp(f,b1,b2),2.2); SX,SZ=1+.02*u,1+.42*u; tl=-min(z for _,z in L)*1.42
        G=Vector((GX[i],GY[i],.09 if LY[i] else tl*math.cos(LE[i])-.15)); H=Vector((GX[i]*.94,GY[i]-.12,1.25+.22*((i*3)%4)/3+(.35 if abs(GX[i])<.5 else 0))); c=Vector((cx,0,cz)).lerp(H,u); c.x+=.22*math.cos(ph)*math.sin(math.pi*u); c.z+=.30*math.sin(math.pi*u); c=c.lerp(G,v)
        w=max(0,f-b2); q=.09*math.sin(w*3.6)*math.exp(-w*.7)*(v>=1); sp=2*math.pi*w_*(1 if i%2 else -1); dr=.60*ei(ramp(f,16.0+.2*j,20))*(1 if GX[i]>0 else -1); c.z-=.60*ei(ramp(f,18.5,23))
        put(n,c,(.10*math.sin(math.pi*u)-LY[i]*v,-r+(r+LE[i])*w_+(q+dr)*(not LY[i]),sp),(SX,1,SZ))
def club_(f): # 고블린 추장의 곤봉: 작은 화면에서도 가시가 윤곽에 보이게 뼈 가시를 굵고 길게 세 줄 두른다
    wd=s4.m_root(hi='#8a6846',tip='#b89a6c'); bo=m_pale('#6a5a42','#d8c8a6','#fff6de',.45); rp=m_pale('#3a2a18','#8a6a40','#c8a470',.8); ir=m_steel('#1a1814','#5e5648','#c8bca8',rust=.45,rough=.42); so=m_soil('#100c08','#3a2c20','#6a5440'); hv=eo(ramp(f,1,5),2); d=ei(ramp(f,7.2,10),2.4); fall=ei(ramp(f,18,23)); an=.95*(1-d)+.05*math.sin(f*2.6)*math.exp(-max(0,f-10)*.5)*(f>=10); o=[]
    P=[(-1.35,0,.16),(-.9,0,.15),(-.3,.0,.17),(.2,0,.20),(.62,0,.24),(.90,0,.23)]; q=tube('lg',spline(P,40),[.085+.02*math.sin(i) if i<14 else .085+.27*min(1,(i-13)/12)**1.2-(.10 if i==39 else 0) for i in range(40)],wd,18); displace(q,.05,5,3); o.append(q)
    for i in range(3): o.append(prim('tor',rp,major_radius=.105,minor_radius=.032,location=(-1.02+.080*i,0,.155))); o[-1].rotation_euler=(0,math.pi/2,0)
    for x,A in ((.24,(1.75,.55,-1.0,-2.1)),(.50,(1.25,2.35,-.25,-1.55)),(.76,(1.85,.75,-.75,-2.3))):
        for k,a in enumerate(A): o.append(thorn((x,-math.cos(a)*.27,.22+math.sin(a)*.27),(.12+.25*(x>.7),-math.cos(a),math.sin(a)),.36,.095,bo))
    o.append(thorn((.88,0,.24),(1,0,.06),.40,.105,bo))
    for x,r in ((.10,.245),(.37,.345),(.63,.365)): o.append(prim('tor',ir,major_radius=r,minor_radius=.034,location=(x,0,.19+.05*x))); o[-1].rotation_euler=(0,math.pi/2,0)
    p=s4.piv(o,(-1.2,0,.12)); put(p,(-.78,.05,.30-.16*d+.30*(1-hv)-.9*fall),(0,-an,-.28),.92)
    if f>=9.4:
        for i in range(9): a=i*.698; k=eo(ramp(f,9.4,12))*(1-ei(ramp(f,17,22))); R=.38+.16*(i%2); rock((.42+math.cos(a)*R*(.8+.4*k),math.sin(a)*R*.75,.02+.12*k),.15*k+.001,so,i,rot=k*.7,flat=.8)
        chunks(f,9.5,16,7,so,size=(.05,.13),speed=(1.0,2.4),up=(2.6,5.0),src=.5)
def club3(f): # 고블린 추장: 가시가 굵어진 곤봉이 두 번 찍고 머리통이 쪼개져 튄다
    old=s4.club; s4.club=club_
    try: club2(f)
    finally: s4.club=old
def lr_(K,n): return [K[k]+(K[k+1]-K[k])*(u-k) for i in range(n) for u in [i/(n-1)*(len(K)-1)] for k in [min(int(u),len(K)-2)]]
def lerpk(K,z): # [(z,값…)] 사이를 부드럽게 잇는다
    if z<=K[0][0]: return K[0][1:]
    for a,b in zip(K,K[1:]):
        if z<=b[0]: u=(z-a[0])/(b[0]-a[0]); u=u*u*(3-2*u); return tuple(x+(y-x)*u for x,y in zip(a[1:],b[1:]))
    return K[-1][1:]
BOOT=[(0,-.34,.93,.175),(.05,-.37,.97,.200),(.11,-.38,.84,.212),(.19,-.38,.62,.205),(.28,-.365,.42,.185),(.38,-.35,.245,.168),(.50,-.34,.125,.160),(.66,-.35,.075,.168),(.90,-.385,.085,.200),(1.16,-.435,.115,.240),(1.44,-.50,.165,.285)] # 높이, 뒤, 앞, 반너비
def bootpt(z,phi,off=0): # 옆모습(앞뒤 끝)과 너비로 만든 장화 겉면. 아래쪽은 앞코가 뾰족한 신발 바닥 모양, 위로 갈수록 타원
    b,f,w=lerpk(BOOT,z); c,s=math.cos(phi),math.sin(phi); u=(1+c)/2; toe=cl((.42-z)/.30); x=b+(f-b)*u
    ye=abs(s); yt=(math.sin(math.pi*min(1,u**.62))**.9 if u<1 else 0)*1.0; y=(ye*(1-toe)+yt*toe)*w*(1 if s>=0 else -1); n=Vector((c*.8,s,.35*(c>0))).normalized(); p=Vector((x,y,z)); return p+n*off
def bootT(p): return p.x*.86-p.z*.80            # 발등을 따라 앞으로 갈수록 커지는 값(판이 겹치는 방향)
def ironboot(st,br,dk,lt): # 속이 빈 쇠장화: 뾰족한 앞코, 발등에 겹친 판, 정강이 능선, 벌어진 목, 뒤꿈치 박차. 앞코는 +x 를 본다
    Z=[1.44*(i/64)**1.35 for i in range(65)]; n=72; V=[]; Fc=[]; W=.185; T0=-.34
    for z in Z:
        for k in range(n):
            ph=6.283*k/n; p=bootpt(z,ph); t=bootT(p); o=0
            if t>T0 and p.x>-.12: o=.030*(1-((t-T0)/W)%1)*cl((t-T0)/.05)*cl((p.x+.12)/.12)      # 판마다 앞쪽 끝이 다음 판 위로 들린다
            V.append(tuple(bootpt(z,ph,o)))
    for i in range(64):
        for k in range(n): a,b=i*n+k,i*n+(k+1)%n; Fc.append((a,b,b+n,a+n))
    Fc.append(tuple(range(n))[::-1]); o=[obj('boot',V,Fc,st)]; subsurf(o[0],0)
    for m in range(6): # 판 끝의 놋쇠 테
        tk=T0+W*m+.004; L=[]
        for k in range(-30,31):
            ph=k*.052*1.55; lo,hi=.012,.95
            if bootT(bootpt(lo,ph))<tk or bootT(bootpt(hi,ph))>tk: continue
            for _ in range(22): mid=(lo+hi)/2; lo,hi=(mid,hi) if bootT(bootpt(mid,ph))>tk else (lo,mid)
            q=bootpt(lo,ph,.020)
            if q.x>-.10: L.append(q)
        if len(L)>4: o.append(tube('hem',L,.011,br if m%2==0 else lt,8))
    top=[bootpt(1.44,6.283*k/40,.012) for k in range(41)]; o.append(tube('rim',top,.030,br,10)); cap=[tuple(bootpt(1.425,6.283*k/40,-.02)) for k in range(40)]; o.append(obj('in',cap,[tuple(range(40))],dk))
    for z in (.56,1.02): L=[bootpt(z,6.283*k/40,.012) for k in range(41)]; o.append(tube('strap',L,.026,lt,10)); o.append(put(prim('sph',br,radius=.045,segments=12,ring_count=8),tuple(bootpt(z,-1.35,.035))))
    o.append(tube('rg',spline([tuple(bootpt(z,0,.016)) for z in (.44,.62,.90,1.16,1.44)]+[(.23,0,1.60)],30),lr_([.012,.030,.036,.036,.030,.004],30),br,10))
    o.append(put(prim('sph',br,radius=.075,segments=16,ring_count=10),tuple(bootpt(.40,-1.75,.02)),(0,0,0),(1,.5,1))); o.append(thorn((-.35,0,.30),(-1,0,.34),.34,.050,br)); o.append(thorn((-.46,0,.35),(-.4,0,1),.13,.032,br)); return o
def boot2(f): # 핏빛 수호로 추격자: 속이 빈 검은 쇠장화가 내리찍고, 한 걸음 더 나아가 또 찍는다. 먹에 가까운 검붉은 자국이 남고 장화는 판으로 무너진다
    st=m_steel('#2b3137','#4a545d','#82909c',rust=.08,rough=.25); br=m_steel('#2a1c10','#8a6a44','#e6c896',rust=.16,rough=.32); dk=m_plain('#020203',1.0); lt=m_plain('#1c100c',.7); ink=m_liquid('#0a0203','#34090f','#74202a',.12); so=m_stone('#101012','#2e2c2e','#5e5a58'); X0,X1=-.46,.28; F2,F3=14.0,15.0; fall=ei(ramp(f,19,23)); sc=.35+.65*eo(ramp(f,0,5),2)
    x,z,a=keys(f,[(0,X0-.10,.98,-.36),(5,X0-.04,.98,-.36),(7.4,X0-.02,1.08,-.44),(10,X0,0,0),(11.1,X0,0,.03),(12.3,X0+.38,.62,.40),(13.0,X1-.10,.78,-.34),(F2,X1,0,0),(40,X1,0,0)]) if not 7.4<f<10 else (X0-.02+.02*ei(ramp(f,7.4,10)),1.08*(1-ei(ramp(f,7.4,10),2.4)),-.44*(1-ei(ramp(f,7.4,10),1.6)))
    O=ironboot(st,br,dk,lt); g=group(O,(x,0,z),(0,a,0),1.06*sc)
    if f>=F3: P=cut([g],11,5,dk,c=(X1-.1,0,.6),near=.4,jag=.10); throw(P,T(f,F3),9,c=(X1-.1,.1,.2),out=.75,up=(.2,1.7),spin=3.2,g=14,delay=lambda c:.035*max(0,1.3-c.z),shrink=1-ramp(f,20.5,23))
    for x0,t0,sd,k0 in ((X0,10.0,2,1.0),(X1,F2,5,1.10)): # 발자국: 뾰족한 앞창과 굽 두 덩이. 먹피는 낮게 한 번 밀려났다 가라앉는다
        k=eo(ramp(f,t0-.1,t0+1.2),2)*(1-.9*ramp(f,18.5,23))
        if k>.04:
            for cx,r,sy in ((.40,.50,.46),(-.30,.24,.84)): p=puddle(ink,r*k*k0,.05,sd+int(cx*10),wob=.09); p.scale=(1,sy,1); p.location=(x0+cx,-.03,.002)
            for i,(px,py,pr) in enumerate(((-.62,-.20,.055),(1.02,-.20,.060),(.70,.30,.045))): p=puddle(ink,pr*k,.03,i); p.location=(x0+px,py*k,.002)
        h=eo(ramp(f,t0-.1,t0+.9),2)*(1-ei(ramp(f,t0+1.1,t0+3.0)))
        if h>.05: at((x0+.22,0,0),crown,ink,.40*k0,.20*k0*h,7,sd+3,lean=1.7,thick=.05,drops=0)
    if f>=F2-.1:
        k=back(ramp(f,F2-.1,F2+1.6),1.2)*(1-ei(ramp(f,18.5,23)))
        if k>.02:
            for i in range(8): a_=i*.785+.3; R=.62+.12*(i%2); rock((X1+.24+math.cos(a_)*R,math.sin(a_)*R*.62,.02+.07*k),(.075+.03*(i%3))*k+.001,so,i+2,rot=k*.6,flat=.7)
def bsand(a='#0a0a0e',b='#26252e',c_='#6a6d82'): # 검은 모래: 알갱이가 보이는 거친 결, 푸른 기는 살짝만
    m=M('sand'); v=coords(m); n=nz(m,v,60,3,.75); n2=nz(m,v,5,6,.6); c=m.ramp(n2,[(.3,hx(a)),(.55,hx(b)),(.8,hx(c_))]); finish(m,c,.85,n,1.0,dist=.035,spec=.25); return m
def scythe2(f): # 휴식 수확관: 검은 모래 낫이 내리찍혀 바닥을 긁어 거두고, 모래를 쏟으며 높이 들렸다가 날끝부터 풀려 흩어진다
    m=bsand('#23232c','#55556a','#a4a8c0'); lo=bsand(); ice=m_emit('#a4c4ff',2.6*(1-ramp(f,15,18))+.1,'#30406a'); up=eo(ramp(f,1,6.5),2); sw=ei(ramp(f,7.4,10),2.2); D2=math.degrees
    th0=-10-9*eo(ramp(f,5,7.4))+56*sw
    if f<=10: th,fx,fz=th0,.54,0
    else: th,fx,fz=keys(f,[(10,46,.54,0),(12.5,39,.90,.02),(14.9,-24,.76,.10),(23,-27,.76,.04)]); th+=1.6*math.sin(f*7)*(f<12.4)
    th=math.radians(th); kb=1-ramp(f,14.0,17.2)**1.1; kh=1-ramp(f,16.2,18.8); N=26; C=[]
    for i in range(N): t=i/(N-1); C.append((-1.22*math.sin(t*1.40)/.985,1.52+.20*math.sin(math.pi*min(1,t*1.15))-.80*t**2.1,.215*(1-t)**.60*min(1,.42+t*5)+.003))
    def nrm(i): a,b=C[max(0,i-1)],C[min(N-1,i+1)]; dx,dz=b[0]-a[0],b[1]-a[1]; l=math.hypot(dx,dz); nx,nz_=-dz/l,dx/l; return (-nx,-nz_) if nz_<0 else (nx,nz_)
    o=[]; q=max(0,int(round(kb*(N-1))))+1
    if q>=4:
        U=[];L=[];E=[]
        for i,(x,z,w) in enumerate(C[:q]): nx,nz_=nrm(i); U.append((x+nx*w*.8,z+nz_*w*.8)); L.append((x-nx*w,z-nz_*w)); E.append((x-nx*(w+.030+.012*(i%3==1)),z-nz_*(w+.030+.012*(i%3==1))))
        b=extr('b',U+L[::-1],.075,m,bev=.03 if q>8 else 0); displace(b,.012,9,2); o.append(b)
        if q>5: o.append(extr('e',L[2:]+[(2*a-c,2*b_-d) for (a,b_),(c,d) in zip(E[2:],L[2:])][::-1],.05,ice,bev=0))
    ht=1.64*kh
    if kh>.06:
        H=[p for p in spline([(.10,0,-.55),(.05,0,.1),(-.03,0,.75),(.02,0,1.35),(.02,0,1.64)],44) if p.z<=ht]; h=tube('h',H,[.076+.010*math.sin(i*.8) for i in range(len(H))],m,14); displace(h,.022,7,4); o.append(h)
        if kh>.95: b=prim('sph',m,radius=.13,location=(.0,0,1.50),segments=18,ring_count=12); displace(b,.05,5,6); o.append(b)
        for i in range(3):
            if .5+.36*i<ht: o.append(thorn((.03 if i%2 else -.01,0,.35+.36*i),((-1)**i,0,.55),.20,.035,m))
    if o: group(o,(fx,.05,-1.95*(1-up)+fz-.5*ei(ramp(f,19,23))),(.0,-th,0),.90)
    W=lambda x,z:Vector((fx+.9*(x*math.cos(th)-z*math.sin(th)),.05,fz+.9*(x*math.sin(th)+z*math.cos(th)))) # 낫 안의 자리 → 바닥 위 자리
    q_=up*(1-.75*ramp(f,18,23)); pd=puddle(lo,.46*q_+.04,.05*q_+.01,3,wob=.30); displace(pd,.018*q_,8,3+f*.1); pd.location=(fx-.06,.05,0)
    if 9.6<=f<14: # 긁은 자리: 낫끝이 지나간 줄과 그 끝에서 튀는 모래
        xa=-.62; xb=max(xa+.02,min(-.26,W(*C[-6][:2]).x)); k=1-ramp(f,12.6,14); tube('ln',[Vector((xa+(xb-xa)*i/11,-.02,.02)) for i in range(12)],[(.008+.026*math.sin(math.pi*i/11)**.6)*k+.001 for i in range(12)],ice,8)
        at((xb-.02,.0,0),crown,lo,.12+.03*(f-9.6),.36*eo(ramp(f,9.6,10.8))*(1-ei(ramp(f,11.8,13.8))),7,5+int(f),lean=.8,thick=.05)
    r=random.Random(3)
    for i in range(150): # 날에서 쏟아지는 모래: 들리는 동안은 날 전체에서, 풀릴 때는 끊긴 끝에서
        t0=12.2+5.0*r.random(); u=(f-t0)/16
        if u<0 or u>.34: continue
        kk=1-ramp(t0,14.0,17.2)**1.1; s_=(kk*r.random()**.6 if t0<14 else max(.02,kk-.10*r.random())); tt=keys(t0,[(10,46,.54,0),(12.5,39,.90,.02),(14.9,-24,.76,.10),(23,-27,.76,.04)]); a=math.radians(tt[0]); j=min(N-1,int(s_*(N-1))); x,z,w=C[j]; x0=tt[1]+.9*(x*math.cos(a)-z*math.sin(a)); z0=tt[2]+.9*(x*math.sin(a)+z*math.cos(a)); s=r.uniform(.018,.046)*(1-.5*ramp(u,.22,.34)); zz=z0-8*u*u-.4*u
        rock((x0+r.uniform(-.06,.06)+r.uniform(-.3,.3)*u,.05+r.uniform(-.10,.06),max(.02,zz)),s,m,i%6,rot=i+u*20,flat=.9)
    g_=ramp(f,13.6,17.5); fd=1-ei(ramp(f,18.5,23))
    if g_>.02: q=lathe('pile',[(.50,0),(.36,.03*g_*fd+.004),(.21,.10*g_*fd+.006),(.08,.17*g_*fd+.008),(.001,.20*g_*fd+.01)],lo,44,at=(.12,.06,.02)); displace(q,.045*fd,7,4)
def fluted(z0,z1,mat,R=.25,d=.018,n=18): # 홈이 파인 기둥 몸통: 안으로 둥글게 파인 홈이 날카로운 능선에서 만난다
    m=n*8; Z=[z0+(z1-z0)*i/6 for i in range(7)]; V=[]; Fc=[]
    for z in Z:
        for j in range(m): a=math.tau*j/m; r=R-d*math.sin(math.pi*((j/8)%1))**.8; V.append((math.cos(a)*r,math.sin(a)*r,z))
    for i in range(len(Z)-1):
        for j in range(m): Fc.append((i*m+j,i*m+(j+1)%m,(i+1)*m+(j+1)%m,(i+1)*m+j))
    Fc+=[tuple(range(m-1,-1,-1)),tuple(range((len(Z)-1)*m,len(Z)*m))]; o=obj('fl',V,Fc,mat)
    for p in o.data.polygons: p.use_smooth=len(p.vertices)==4
    for e in o.data.edges:
        a,b=e.vertices
        if a%m==b%m and (a%m)%8==0 or abs(o.data.vertices[a].co.z-o.data.vertices[b].co.z)<1e-6 and o.data.vertices[a].co.z in (min(Z),max(Z)): e.use_edge_sharp=True
    return o
def column(st,em): # 염동으로 뽑힌 기둥: 홈 파인 몸통, 머리 장식, 보랏빛 고리 둘
    o=[fluted(-.70,.40,st),lathe('cp',[(0,.36),(.255,.36),(.27,.42),(.33,.50),(.36,.52),(.36,.62),(0,.62)],st,28)]
    for z,w in ((-.20,.030),(.13,.028)): o.append(prim('tor',em,major_radius=.262,minor_radius=w,major_segments=56,location=(0,0,z)))
    return o
def levstone2(f): # 염동역행: 처박힌 기둥이 네 토막으로 갈라져 하나씩 떠올라 돌다가, 밑토막부터 차례로 쿵쿵 떨어져 구른다
    F0=10.2; st=m_stone('#14151b','#54565f','#b2b2bc'); em=m_emit('#a07cff',(.5+3.4*ramp(f,5,10)) if f<F0 else (2.6+1.6*ramp(f,10.4,12.4))*(1-.94*ramp(f,14,17)),'#241444'); so=m_soil()
    if f<F0:
        up=eo(ramp(f,1,7),2); d=ei(ramp(f,7.8,10),2.6); z=.92*up*(1-d)+.05*math.sin(f*1.1)*(1-d); ti=2.7+.20*math.sin(f*.5)*(1-d)-.35*d; e=node(group(column(st,em),(0,0,0),(0,0,.4))); put(e,(.02,0,.44+z),(.12,ti,.3),(.25+.75*up))
        for i in range(7): a=i*.898+f*.10*(1-d); r=(.74+.12*(i%2))*(1-.10*d); zz=(.50+.26*(i%3)+.10*math.sin(f*.8+i))*up*(1-d)*1.35+.07; rock((math.cos(a)*r,math.sin(a)*r*.7,zz),(.09+.04*(i%3))*up,st,i,rot=f*.12*(1-d)+i,flat=.85)
        chunks(f,9.8,10,8,so,size=(.04,.10),speed=(1.2,2.6),up=(2.2,4.2),src=.45); return
    inn=m_stone('#231d36','#5a5088','#b4a4e0',dark=False); P=[]; rest=column(st,em)
    for co,no in (((0,0,-.37),(.20,.08,1)),((0,0,-.035),(-.18,.10,1)),((0,0,.29),(.13,-.15,1))): hi,lo=halves(rest,co,no,inn); P.append(lo); rest=[hi[0]]; bpy.context.view_layer.update()
    P.append(whole(rest)); qa=Euler((.12,2.35,.7)).to_quaternion(); base=Vector((.02,0,.44)); n=len(P); sink=1.0*ei(ramp(f,19,23))
    # 떠 있을 높이(위 토막부터)와 떨어질 자리: 옆에서 홈과 고리가 보이게 눕힌다
    HZ=(2.06,1.62,1.14,.62); GX=((.34,-.44,.25,.50),(-.78,-.12,.25,-.30),(.80,.08,.25,.25),(-.14,.16,.33,.85))
    for i,(e,ce,sz) in enumerate(P):
        c0=base+qa@ce; u=sm(ramp(f,10.2+.15*i,12.0+.15*i)); s=(-1)**i; ang=1.1*i+.62*(f-10); h=Vector((.15*math.cos(ang),.12*math.sin(ang),HZ[i]+.03*math.sin(f*1.7+i))); td=12.7+.25*(n-1-i); gx,gy,gr,yw=GX[i]; g=90; T_=math.sqrt(2*max(.01,HZ[i]-gr)/g)*16
        fp=Quaternion((1,0,0),math.pi) if i==n-1 else Quaternion() # 머리 장식은 거꾸로 선 채 떠 있다(처박힌 방향 그대로)
        q1=Euler((.16*s,.20*math.cos(i*2.2),0)).to_quaternion()@Quaternion((0,0,1),.50*(f-10)*s)@fp; q2=Quaternion((0,0,1),yw)@Quaternion((0,1,0),math.pi/2)@Quaternion((0,0,1),.5*i)
        p=c0.lerp(h,u); q=qa.slerp(q1,u)
        if f>td:
            v=min(1,(f-td)/T_); hz=h.z-.5*g*((min(f,td+T_)-td)/16)**2; p=Vector((h.x+(gx-h.x)*v*.84,h.y+(gy-h.y)*v*.84,max(gr,hz))); q=q1.slerp(q2,sm(v))
            if v>=1: w=f-td-T_; k=1-math.exp(-w*.55); p.x=h.x+(gx-h.x)*(.84+.16*k); p.y=h.y+(gy-h.y)*(.84+.16*k); p.z=gr+.10*abs(math.sin(w*.95))*math.exp(-w*.75); q=q2@Quaternion((0,0,1),s*.55*k)
            at((gx*.84,gy*.84,0),chunks,f,td+T_,6,i+3,st,size=(.03,.07),speed=(.9,2.0),up=(1.4,3.0),src=.25,life=8)
        p.z-=sink; e.location=p; e.rotation_mode='QUATERNION'; e.rotation_quaternion=q
    for i in range(5): # 함께 떠오르는 돌
        a=i*1.257+.10*f; R=.74+.10*(i%2); k=sm(ramp(f,10.3+.15*i,12.2+.15*i)); d=ei(ramp(f,13.0+.2*i,14.0+.2*i),2); rock((math.cos(a)*R,math.sin(a)*R*.7,.07+(.55+.30*(i%3))*k*(1-d)-sink*.5),.08+.03*(i%3),st,i,rot=f*.12*(1-d)+i,flat=.85)
def splash_(mat,r,h,spikes,seed,**k): # 빗물 튐: 밝고 낮게(검은 발톱처럼 보이던 것)
    k.update(thick=.04); return crown(m_liquid('#2a4048','#7c9fac','#e8f4f8',.06),r,h*.62,spikes+3,seed,**k)
def sedan2(f): # 파란불 역주행: 앞머리가 들이받혀 찌그러지고 보닛이 산 모양으로 접힌다. 꽁무니가 들렸다 '쿵' 떨어지며 바퀴 하나가 빠져 구른다
    F0=10.0
    if f<F0:
        old=s6.crown; s6.crown=splash_
        try: return s6.sedan(f)
        finally: s6.crown=old
    from mathutils import noise
    bd=m_plain('#6a757c',.24,metal=.65,spec=.7); dk=m_plain('#0a0c0f',.4,spec=.6); hot=m_emit('#ff8a4a',2.6*ramp(f,10.4,12)*(1-ramp(f,14,18)),'#2a0c06'); O=made(s6.sedan,10.0); g=[o for o in O if o.name.split('.')[0]=='g' and named([o],'b')][0]; rest_(O,[g]); c=eo(ramp(f,10,11.4),2); fk=f<14 and int(f*2)%2; q=lambda *n:[o for o in g.children if o.name in n]
    dimall(1-.9*ramp(f,10.2,11.0)*(0 if fk else 1) if f<14 else .06)
    def cr(v): k=cl((-.22-v.y)/.78); z=noise.noise(Vector((v.x*4.2,v.y*5.0,v.z*4.0+3))); w=noise.noise(Vector((v.x*9+7,v.y*9,v.z*7))); return Vector((v.x*(1+.10*c*k)+.10*c*k*z,v.y+.48*c*k,v.z+c*k*(.13*z+.06*w-.05*(v.z>.4)))) # 앞쪽이 주름지며 짧아진다
    mould(named([g],'b')[0],cr,4)
    for o in q('Cube','Cube.001','Cube.003','Cube.004','Cube.006','Cube.008','Cube.009','Cube.010'): s=1 if o.location.x>0 else -1; o.location.y+=.46*c; o.location.z+=.05*c*s; o.rotation_euler=(.25*c,.22*c*s,0)
    # 충격에 벌컥 열려 우그러진 보닛: 안쪽 뼈대가 보이고, 그 아래로 달아오른 엔진이 드러난다. 차가 내려앉을 때 한 번 더 주저앉는다
    op=1.08*eo(ramp(f,10.0,11.5),2)+.16*math.sin((f-11)*2.2)*math.exp(-(f-11)*.5)*(f>11)-.42*ei(ramp(f,14.4,15.8),2)+.12*math.sin((f-15.8)*2.4)*math.exp(-(f-15.8)*.8)*(f>15.8); LH=.54; ub=m_plain('#39434a',.6)
    def dent(v): y=-v.y/LH; return Vector((v.x*(1-.05*c*math.sin(y*6)),v.y,v.z+c*(.085*noise.noise(Vector((v.x*2.6,v.y*3.4,3.1)))+.05*noise.noise(Vector((v.x*7,v.y*7,1.7)))-.20*max(0,y-.62)-.10*abs(v.x)*(y>.3))))
    P_=[mould(cube(bd,(.86,LH,.026),(0,-LH/2,.014),bev=.01),dent,6),mould(cube(ub,(.80,LH*.94,.014),(0,-LH/2,-.008),bev=0),dent,6)]+[mould(cube(bd,w_,l_,bev=.006),dent,4) for w_,l_ in (((.05,LH*.84,.03),(-.24,-LH/2,-.026)),((.05,LH*.84,.03),(.24,-LH/2,-.026)),((.62,.05,.03),(0,-LH*.36,-.026)))]
    n1=node(group(P_)); put(n1,(0,-.40,.575),(-op,.05*c,.05*c),1); n1.parent=g
    for m_,wh_,lo in ((dk,(.74,.34,.10),(0,-.50,.47)),(dk,(.40,.24,.10),(0,-.48,.555)),(hot,(.30,.05,.030),(0,-.60,.585)),(hot,(.30,.05,.030),(0,-.40,.612)),(m_plain('#4a5258',.35,metal=.5),(.20,.16,.06),(.02,-.49,.625))): b_=cube(m_,wh_,lo,bev=.02); b_.parent=g
    whs=named([g],'Cylinder'); wh=[o for o in whs if o.name in ('Cylinder.004','Cylinder.005')]; bm=q('Cube.007')
    if bm: bm[0].location+=Vector((.10*c,.34*c,-.03*c)); bm[0].rotation_euler=(0,.34*c,.10*c) # 한쪽이 떨어져 땅에 끌리는 범퍼
    bpy.context.view_layer.update(); t=T(f,10.2); W1=whole(wh); r=.40*eo(ramp(f,10.0,11.7),2)*(1-ei(ramp(f,11.7,13.3),1.9))+.05*math.sin(math.pi*ramp(f,13.3,14.6))+.018*math.sin((f-14.6)*1.9)*math.exp(-(f-14.6)*.30)*(f>14.6); yw=-.24*eo(ramp(f,10,13.3),1.6); P=g.matrix_world@Vector((0,-.38,.0)); p=piv([g],P); ax=(g.matrix_world.to_3x3()@Vector((1,0,0))).normalized(); p.rotation_mode='QUATERNION'; p.rotation_quaternion=Quaternion((0,0,1),yw)@Quaternion(ax,r); p.location=P+Vector((.16*c,.20*c,-1.2*ei(ramp(f,19,23))))
    fly(W1,t,(1.35,-.12,2.7),(0,9,3.2),g=15,rest=.09,lay=(.05,1.50,1.2),bounce=.34)
    k=eo(ramp(f,9.0,11.0))*(1-ei(ramp(f,12,14.6)))
    if k>.03:
        for s in (-1,1): group(splash_(None,.28+.03*(f-10),.36*k,7,5+s,lean=1.0,drops=4,dropv=.5*ramp(f,10,15)),(s*.50-.12,-.34,0),(0,s*.25,0),1)
    chunks(f,10.1,5,4,dk,size=(.025,.05),speed=(1.4,2.6),up=(1.6,3.2),src=.3,life=8)
def linkring2(f): # 인과 고리: 맞물린 두 고리가 서로를 잡아당기다, 저마다 세 토막의 큰 활로 끊어져 사방으로 튀어 나간다
    F0,F1=10.0,11.6; pat=lambda *a,**k:m_steel('#1b212b','#5b677b','#d4e0ee',rust=.06,rough=.26)
    if f<F0:
        old=s6.m_steel; s6.m_steel=pat
        try: return s6.linkring(f)
        finally: s6.m_steel=old
    ir=pat(); em=m_emit('#5fd0ff',3.9*(1+.5*ramp(f,10.4,F1)) if f<F1 else 5.8*(1-.93*ramp(f,12.4,18)),'#0e3a50'); br=1-(1-.4/2.9)**3; gp=.02+.62*br; u=ei(ramp(f,F0,F1),1.5); jt=.03*math.sin(f*8.5)*ramp(f,10.3,F1)*(f<F1); cz=.90+.05*math.sin(7.0); sp=.98; r=random.Random(6); NA=3; fall=ei(ramp(f,19,23))
    for k in (0,1):
        s=1 if k else -1; ph=1.2+k*2.4; C=Vector((s*(.27+.22*br+.17*u)+jt,s*.02,cz+.12*u)); Q=Euler((0,s*(.25*br+.45*u),s*.62)).to_quaternion()@Quaternion((0,1,0),s*(sp-1.3*u)); da=(math.tau-gp)/NA
        for i in range(NA):
            a0=ph+gp/2+da*i; a1=a0+da; am=(a0+a1)/2; e0=.05 if f>=F1 else 0; m0=Vector((math.cos(am)*.44,0,math.sin(am)*.44)); o=[tube('rg',[Vector((math.cos(a0+e0+(a1-a0-2*e0)*j/22)*.50,0,math.sin(a0+e0+(a1-a0-2*e0)*j/22)*.50))-m0 for j in range(23)],.092,ir,16)]
            for j in (.14,.38,.62,.86): a=a0+(a1-a0)*j; o.append(cube(em if j in (.38,.86) else ir,(.11,.205,.055),Vector((math.cos(a)*.50,0,math.sin(a)*.50))-m0,(0,-a,0),bev=.008))
            if f>=F1:
                for a,z in ((a0+e0,-1),(a1-e0,1)): b=prim('cyl',em,vertices=16,radius=.070,depth=.02,location=Vector((math.cos(a)*.50,0,math.sin(a)*.50))-m0+Vector((-math.sin(a),0,math.cos(a)))*z*.055); b.rotation_euler=(0,-a,0); o.append(b)
            e=group(o); e.rotation_mode='QUATERNION'; c=C+Q@m0; q=Q.copy()
            if f>=F1:
                t=(f-F1)/16; d=(c-Vector((0,.05,.80))); d=Vector((d.x,d.y*.5,d.z)).normalized(); v=d*r.uniform(1.1,1.4); v.z=max(-.5,v.z*.8+.55); g=20; rst=.10; dz=c.z-rst; tl=(v.z+math.sqrt(max(0,v.z**2+2*g*max(0,dz))))/g; y=min(t,tl); w=r.uniform(2.6,4.0)*(1 if d.x>0 else -1); c=c+Vector((v.x*y,v.y*y,v.z*y-.5*g*y*y)); q=Quaternion((0,1,0),w*y)@Q; flat=Quaternion((0,0,1),r.uniform(-.7,.7)+(0 if d.x>0 else math.pi))@Quaternion((1,0,0),math.pi/2)
                if t>tl: z=t-tl; c.x+=v.x*.14*(1-math.exp(-z*7)); c.z=rst+.08*abs(math.sin(z*13))*math.exp(-z*8); q=q.slerp(flat,sm(min(1,z/.16)))
            c.z-=.6*fall; e.location=c; e.rotation_quaternion=q
OBJ=dict(boot2=boot2,club3=club3,clocktower2=clocktower2,mirror2=mirror2,mirror3=mirror3,scythe2=scythe2,levstone2=levstone2,sedan2=sedan2,linkring2=linkring2)
