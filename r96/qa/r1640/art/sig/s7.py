# 4부 정예 수문장 49~60 고유 스킬 입체: 시계 부품 하나씩, 실루엣이 모두 다르다
from kit import *
from s2 import lathe
from s3 import piv,fall_at
from s4 import cube
from s5 import node,quake
BR=lambda:m_gold('#1a1209','#5a4522','#b8955a',.42)
def m_glass(col,al,es=0):
    m=m_plain(col,.06,spec=1); m.b.inputs['Alpha'].default_value=al
    if es: m.b.inputs['Emission Color'].default_value=(*hx(col),1); m.b.inputs['Emission Strength'].default_value=es
    return m
DK=lambda:m_steel('#0b0c0e','#30333a','#8e949e',rust=.15,rough=.34)
def gearobj(mat,R,r,t,n,spokes=5,hole=.12): # 이가 선 톱니바퀴(x-z 평면)
    P=[]; 
    for i in range(n):
        a=i*math.tau/n; w=math.tau/n
        for q,k in ((-.30,r),(-.18,R),(.18,R),(.30,r)): P.append((math.cos(a+w*q)*k,math.sin(a+w*q)*k))
    m=len(P); I=[(math.cos(math.atan2(z,x))*r*.76,math.sin(math.atan2(z,x))*r*.76) for x,z in P]; V=[(x,-t/2,z) for x,z in P]+[(x,t/2,z) for x,z in P]+[(x,-t/2,z) for x,z in I]+[(x,t/2,z) for x,z in I]; Fc=[]
    for i in range(m): j=(i+1)%m; Fc+=[(i,j,m+j,m+i),(2*m+i,3*m+i,3*m+j,2*m+j),(i,2*m+i,2*m+j,j),(m+i,m+j,3*m+j,3*m+i)]
    o=[obj('ge',V,Fc,mat,False)]; bevel(o[0],.012,2)
    for i in range(spokes): a=i*math.tau/spokes; o.append(cube(mat,(r*.64,t*.7,r*.13),(math.cos(a)*r*.46,0,math.sin(a)*r*.46),(0,-a,0),bev=.012))
    q=prim('tor',mat,major_radius=hole+.045,minor_radius=.055,location=(0,0,0)); q.rotation_euler=(math.pi/2,0,0); o.append(q); return o
def gear(f): # 49 시간 톱니: 커다란 톱니바퀴가 땅을 갈며 솟아 돌다가 멎는다
    br=BR(); em=m_emit('#ff9a4a',.5+3*ramp(f,7,10)*(1-ramp(f,12,18)),'#4a1c08'); so=m_soil(); up=back(ramp(f,1,8),.8); fall=ei(ramp(f,17,23)); a=-f*.30 if f<10 else -3.0-.9*(1-math.exp(-(f-10)*.5)); g=group(gearobj(br,.82,.68,.17,14),(0,0,0),(0,0,0)); e=node(g); put(e,(0,0,.60-1.55*(1-up)-1.6*fall),(0,a,0),1)
    q=prim('tor',em,major_radius=.50,minor_radius=.018); q.rotation_euler=(math.pi/2,0,0); q.location=(0,-.10,.60-1.55*(1-up)-1.6*fall)
    e.rotation_euler=(0,a,0); 
    for i in range(9): x=-.72+.18*i; k=eo(ramp(f,1+i%3,6))*(1-fall); rock((x,-.10+.20*(i%2),.03),(.09+.05*(i%3))*k+.001,so,i,rot=k+f*.05*(f<10),flat=.7)
    chunks(f,3.2,8,3,so,size=(.03,.08),speed=(.8,1.8),up=(1.8,3.4),src=.5); chunks(f,9.6,12,7,so,size=(.03,.10),speed=(1.0,2.4),up=(2.2,4.4),src=.5)
def hourglass(f): # 50 역행 모래: 모래시계가 뒤집히며 모래가 거꾸로 솟고, 유리가 터진다
    br=BR(); gl=m_glass('#9cc4dc',.30,.10); sa=m_soil('#4a4a80','#8a8ad0','#e4e4ff'); up=eo(ramp(f,1,5.5),2); tn=eo(ramp(f,5,9),2)*math.pi; fall=ei(ramp(f,17.5,23)); o=[]; H=.62
    pop=back(ramp(f,9.4,12.4),1.2)
    for z in (-H,H): o.append(lathe('cp',[(0,z-.06),(.42,z-.06),(.46,z),(.42,z+.06),(0,z+.06)],br,40)); q=o[-1]; q.location=(0,0,(-.44*pop if z<0 else 0)); q.rotation_euler=(0,(.42*pop if z<0 else 0),0) # 뒤집힌 뒤라 아래(-H)가 위다
    for i in range(3): a=i*math.tau/3+.4; o.append(tube('rd',[(math.cos(a)*.38,math.sin(a)*.38,-H),(math.cos(a)*.33,math.sin(a)*.33,0),(math.cos(a)*.38,math.sin(a)*.38,H)],[.035,.028,.035],br,10))
    fl=ramp(f,2,9); prof=lambda s:[(.02,s*.04),(.05,s*.06),(.17,s*.18),(.27,s*.34),(.29,s*.46),(.27,s*.55)]
    if f<10:
        for s in (-1,1):
            q=lathe('gb',prof(s),gl,40); q.visible_shadow=False; o.append(q); o.append(lathe('sa',[(0,s*.10),(.12*(1-fl if s>0 else fl)+.02,s*.16),(.22*((1-fl) if s>0 else fl)+.02,s*.32),(.24*((1-fl) if s>0 else fl)+.02,s*.50),(0,s*.52)],sa,30))
    g=group(o,(0,0,0),(0,0,0),1.0); e=node(g); put(e,(0,0,.74-1.9*(1-up)-1.7*fall+.16*math.sin(min(1,ramp(f,5,9))*math.pi)),(quake(f,.05),tn+quake(f,.05,3),.2),1.02)
    if f>=9.6: # 거꾸로 솟는 모래 기둥
        k=eo(ramp(f,9.4,12)); w=1-ei(ramp(f,14,20)); c=tube('co',[(0,0,.10),(.02,0,.55),(-.03,0,.60+.60*k),(.03,0,.70+1.05*k)],[.25*w+.004,.13*w+.004,.24*w+.004,.40*w*k+.004],sa,26); displace(c,.05*w,8,f%3)
        chunks(f,9.6,30,4,sa,size=(.020,.055),speed=(1.0,2.6),up=(3.0,5.4),src=.2)
def bell(f): # 51 정오의 종: 큰 종이 떨어져 땅을 치고, 울릴 때마다 테가 떨린다
    br=BR(); dk=DK(); em=m_emit('#ffd28a',.3+2.8*ramp(f,9.4,10.4)*(1-ramp(f,12,18)),'#4a300c'); so=m_stone(); hv=eo(ramp(f,1,5.5),2); d=ei(ramp(f,7.2,10),2.6); fall=ei(ramp(f,18,23)); sw=.16*math.sin(f*1.1)*(1-d)+.13*math.sin((f-10)*1.7)*math.exp(-max(0,f-10)*.22)*(f>=10); o=[]
    o.append(lathe('be',[(.60,0),(.655,.02),(.64,.10),(.54,.26),(.46,.50),(.42,.76),(.33,.96),(.16,1.06),(0,1.08)],br,56)); o.append(lathe('in',[(.60,.0),(.54,.03),(.46,.26),(.38,.5),(0,.6)],m_plain('#050404',.8),40))
    for z,r in ((.13,.632),(.42,.492),(.80,.415)): o.append(prim('tor',br,major_radius=r,minor_radius=.022,location=(0,0,z),major_segments=56,minor_segments=8))
    q=prim('tor',em,major_radius=.560,minor_radius=.016,location=(0,0,.235),major_segments=56,minor_segments=8); o.append(q); o.append(prim('sph',dk,radius=.12,location=(.10*math.sin(f*1.3),-.05,.02),segments=18,ring_count=12)); q=prim('tor',dk,major_radius=.12,minor_radius=.042,location=(0,0,1.18)); q.rotation_euler=(math.pi/2,0,0); o.append(q)
    g=piv(o,(0,0,1.18)); put(g,(0,0,1.18+.50*(1-d)-2.0*fall),(0,sw,.2),(.2+.8*hv)*1.02)
    for i in range(9): a=i*.698; k=eo(ramp(f,9.7,11))*(1-fall); rock((math.cos(a)*.74,math.sin(a)*.56,.03),(.08+.04*(i%2))*k+.001,so,i,rot=k,flat=.7)
    chunks(f,9.8,14,5,so,size=(.03,.09),speed=(1.4,2.8),up=(1.8,3.6),src=.55)
def secondhand(f): # 52 멈춘 초침: 길고 가는 초침이 허공에서 한 칸씩 떨다가 멎은 채로 꽂힌다
    dk=DK(); br=BR(); em=m_emit('#9ad8ff',.4+3*ramp(f,8,10)*(1-ramp(f,12,18)),'#143044'); ic=m_liquid('#3a5a68','#9ac4d4','#f0fafc',.12,'#9fd0e0',.12,3); so=m_stone(); hv=eo(ramp(f,1,5),2); d=ei(ramp(f,8.2,10),2.6); fall=ei(ramp(f,18,23)); tk=(int(f*.75)%2-.5)*.10*(f<8)*(f>2); o=[]
    o.append(extr('hd',[(-.050,1.30),(-.105,.50),(-.080,.10),(0,-.34),(.080,.10),(.105,.50),(.050,1.30)],.090,dk,bev=.012)); o.append(extr('ln',[(-.018,1.20),(-.026,.12),(.026,.12),(.018,1.20)],.106,em,bev=0)); q=prim('tor',br,major_radius=.215,minor_radius=.066,location=(0,0,1.48)); q.rotation_euler=(math.pi/2,0,0); o.append(q); o.append(extr('tl',[(-.07,1.68),(-.13,1.88),(0,2.02),(.13,1.88),(.07,1.68)],.08,dk,bev=.012)); q=prim('cyl',br,vertices=24,radius=.135,depth=.13,location=(0,0,.98)); q.rotation_euler=(math.pi/2,0,0); o.append(q)
    group(o,(0,0,.02+.34*(1-d)-2.1*fall),(quake(f,.05),.05+tk+quake(f,.05,3),.22),(.2+.8*hv)*.98)
    k=eo(ramp(f,9.8,12.4))*(1-ei(ramp(f,18,22))) # 멎은 자리에 서리 결정
    for i in range(14):
        a=i*.449; L=(.30+.22*((i*5)%3)/2)*k; 
        if L>.03: r0=.20+.22*(i%2); b=Vector((math.cos(a)*r0,math.sin(a)*r0*.8,0)); dr=Vector((math.cos(a)*.75,math.sin(a)*.6,1)).normalized(); q=lathe('ic',[(0,-.02),(.080*k,0),(.070*k,L*.6),(0,L)],ic,6); q.location=b; q.rotation_euler=dr.to_track_quat('Z','Y').to_euler(); 
    chunks(f,9.8,10,5,so,size=(.03,.07),speed=(.9,2.0),up=(1.8,3.6),src=.25)
def spring(f): # 53 태엽 사슬: 감긴 태엽이 부르르 떨다 한꺼번에 풀려 위로 튄다
    st=m_steel('#16181c','#5a626e','#d0d8e4',rust=.05,rough=.22); br=BR(); em=m_emit('#ffb05a',.4+2.8*ramp(f,8.6,10)*(1-ramp(f,12,17)),'#4a2408'); up=eo(ramp(f,1,6),2); un=back(ramp(f,9.2,11.4),1.8); fall=ei(ramp(f,17.5,23)); sh=.03*math.sin(f*4.1)*ramp(f,6,9.4)*(f<10); turns=4.2; n=150; V=[];Fc=[]; w=.13
    for i in range(n):
        t=i/(n-1); a=t*turns*math.tau+1.2*un*(1-t)+f*.05; r=(.12+.52*t)*(1+.10*un*math.sin(t*9)); z=.16+(1-t)*1.42*un+.10*un*math.sin(t*14+f*1.5)*math.exp(-max(0,f-11)*.2); 
        for q in (-1,1): V.append((math.cos(a)*r+sh,math.sin(a)*r*.96,z+q*w*(1-.35*un*(1-t))))
    for i in range(n-1): Fc.append((2*i,2*i+1,2*i+3,2*i+2))
    b=obj('sp',V,Fc,st); q=b.modifiers.new('so','SOLIDIFY'); q.thickness=.030; o=[b,lathe('ds',[(0,-.02),(.74,-.02),(.78,.03),(.74,.06),(0,.06)],br,52),tube('ax',[(0,0,.0),(0,0,.40)],[.075,.065],br,14)]
    for i in range(12): a=i*math.tau/12; o.append(cube(em if i%3==0 else br,(.09,.05,.05),(math.cos(a)*.735,math.sin(a)*.735,.055),(0,0,a),bev=.008))
    group(o,(0,0,.02-.9*(1-up)-1.9*fall),(quake(f,.03),0,0),1.05); chunks(f,9.8,8,6,br,size=(.018,.045),speed=(1.0,2.4),up=(2.4,4.6),src=.3)
def crackdial(f): # 54 금 간 시계판: 바닥에 누운 시계판이 돌아가다 가운데부터 꽃잎처럼 들려 깨진다
    br=BR(); pl=m_pale('#4a463c','#9a927c','#dcd2b8',.5); dk=m_plain('#0c0a0a',.5); em=m_emit('#9c1a12',.28+.75*ramp(f,6.5,10)*(1-ramp(f,13,18)),'#2a0604'); up=eo(ramp(f,1,5.5),2); op=back(ramp(f,9.2,11.6),1.3); fall=ei(ramp(f,17.5,23)); R=.92; n=9; o=[]
    q=prim('tor',br,major_radius=R+.06,minor_radius=.055,location=(0,0,.05),major_segments=72,minor_segments=12); o.append(q)
    r=random.Random(3); cut=[i*math.tau/n+r.uniform(-.16,.16) for i in range(n)]
    for i in range(n): # 조각: 안쪽 끝이 들린다
        a0,a1=cut[i],cut[(i+1)%n]+(math.tau if i==n-1 else 0); m=8; g=.012; P=[(math.cos(a0+g+(a1-a0-2*g)*k/m)*R,math.sin(a0+g+(a1-a0-2*g)*k/m)*R) for k in range(m+1)]; am=(a0+a1)/2; c=(math.cos(am)*.05,math.sin(am)*.05); P=[c]+P; k=len(P); V=[(x,y,0) for x,y in P]+[(x,y,.05) for x,y in P]; Fc=[tuple(range(k-1,-1,-1)),tuple(range(k,2*k))]+[(j,(j+1)%k,(j+1)%k+k,j+k) for j in range(k)]; s=[obj('pc',V,Fc,pl,False)]
        for h in range(12):
            a=h*math.tau/12+.26; b=a if a>=a0 else a+math.tau
            if a0<b<a1: L=.27 if h%3==0 else .17; s.append(cube(dk,(L,.085 if h%3==0 else .055,.02),(math.cos(a)*(R-.06-L/2),math.sin(a)*(R-.06-L/2),.055),(0,0,a),bev=0))
        hx_=(math.cos(am)*R,math.sin(am)*R,0); g_=piv(s,hx_); ax=Vector((-math.sin(am),math.cos(am),0)); from mathutils import Quaternion as Q_
        rear=math.sin(am)>.25; an=((.74+.30*((i*2)%3)) if rear else (.13+.07*(i%3)))*op; sl=.10 if rear else .15;  g_.rotation_mode='QUATERNION'; g_.rotation_quaternion=Q_(ax,an); g_.location=(hx_[0]*(1+sl*op),hx_[1]*(1+sl*op),.03+.04*op); o.append(g_)
    q=prim('cyl',em,vertices=40,radius=R*.90,depth=.02,location=(0,0,.012)); o.append(q)
    for L,w,sp,end in ((.74,.075,1.35,.80),(.52,.10,.42,1.27)): # 바늘: 돌다가 깨지는 순간 영웅 앞쪽을 가리킨 채 멈춘다(몸에 가리지 않게)
        h=extr('h',[(-w*.4,-.10),(-w,L*.6),(0,L),(w,L*.6),(w*.4,-.10)],.03,dk,bev=0); h.rotation_euler=(-math.pi/2,0,-math.pi*end+(10-min(f,10))*sp); h.location=(0,0,.12+.02*(w>.08)+.30*op); o.append(h)
    group(o,(0,.05,-.35*(1-up)-.95*fall),(.10,0,.1),(.15+.85*up)*1.06); chunks(f,9.6,14,4,pl,size=(.03,.08),speed=(1.0,2.4),up=(2.2,4.4),src=.35)
def sundial(f): # 55 검은 해시계: 삼각 바늘판이 솟아 그림자가 한 바퀴 돌고, 그림자 자리에서 가시가 오른다
    st=m_stone('#0b0c10','#2e3038','#74767f'); em=m_emit('#a86aff',.5+3*ramp(f,6.5,10)*(1-ramp(f,13,18)),'#200c3a'); bk=m_chitin('#040208','#1a0c30','#4a2a80',.42); up=eo(ramp(f,1,5.5),2); gn=eo(ramp(f,3,7),2); fall=ei(ramp(f,18,23)); o=[lathe('d',[(0,0),(.90,0),(.94,.06),(.90,.13),(.80,.15),(0,.15)],st,64)]
    for i in range(12): a=i*math.pi/6; L=.16 if i%3==0 else .10; o.append(cube(em,(L,.030,.014),(math.cos(a)*(.76-L/2),math.sin(a)*(.76-L/2),.152),(0,0,a),bev=0))
    q=prim('tor',st,major_radius=.80,minor_radius=.026,location=(0,0,.15),major_segments=64,minor_segments=8); o.append(q)
    G=[(-.42,.14),(.40,.14),(.36,.40),(.30,1.22),(.18,1.16),(-.02,.66),(-.26,.30)]; g=extr('gn',G,.10,st,bev=.018); g.location=(0,0,-1.25*(1-gn)); o.append(g); e=extr('ge',[(-.24,.33),(0,.70),(.185,1.12),(.205,1.10),(.03,.66),(-.20,.31)],.115,em,bev=0); e.location=(0,0,-1.25*(1-gn)); o.append(e)
    group(o,(0,.06,-.35*(1-up)-1.7*fall),(quake(f,.03),0,.55),1.0)
    a0=.55+f*.62 if f<10 else 6.75
    if 3<f<10: # 도는 그림자
        P=[(0,0,.0),(math.cos(a0-.13)*.78,math.sin(a0-.13)*.78,0),(math.cos(a0+.13)*.78,math.sin(a0+.13)*.78,0)]; q=obj('sh',P,[(0,1,2)],m_plain('#000000',.9)); q.location=(0,.06,.170)
    k=back(ramp(f,9,11),1.3)*(1-ei(ramp(f,15,20)))
    if k>.02:
        for i in range(8): a=i*math.pi/4+.3; r=.62+.10*(i%2); thorn((math.cos(a)*r,math.sin(a)*r*.96+.06,.12),(math.cos(a)*.25,math.sin(a)*.22,1),(.66+.22*(i%3))*k,.075,bk)
def redhour(f): # 56 붉은 시침: 장식이 달린 두툼한 붉은 시침이 도끼처럼 내리찍힌다
    rd=m_steel('#1c0406','#6e1018','#c0343c',rust=.06,rough=.32); dk=DK(); em=m_emit('#ff4a4a',.6+3.4*ramp(f,8.5,10)*(1-ramp(f,12,17)),'#4a0810'); br=BR(); so=m_stone(); up=eo(ramp(f,1,5),2); wd=eo(ramp(f,4,7.4),2); d=ei(ramp(f,7.8,10),2.6); fall=ei(ramp(f,17.5,23)); o=[]
    P=[(-.06,.0),(-.06,.52),(-.20,.64),(-.27,.82),(-.20,1.0),(-.08,1.10),(0,1.42),(.08,1.10),(.20,1.0),(.27,.82),(.20,.64),(.06,.52),(.06,0)]; o.append(extr('h',P,.10,rd,bev=.028)); q=prim('tor',em,major_radius=.105,minor_radius=.022,location=(0,-.055,.82)); q.rotation_euler=(math.pi/2,0,0); o.append(q); o.append(extr('ln',[(-.014,.10),(-.014,.66),(.014,.66),(.014,.10)],.115,em,bev=0)); q=prim('cyl',br,vertices=28,radius=.16,depth=.16,location=(0,0,0)); q.rotation_euler=(math.pi/2,0,0); o.append(q); q=prim('sph',dk,radius=.075,location=(0,-.09,0),segments=16,ring_count=10); o.append(q)
    an=-.55*wd-.0+2.18*d-.10*math.exp(-abs(f-11.2)*.9)*(f>10); g=group(o,(0,0,0),(0,0,0),1.06); e=node(g); put(e,(-.52,0,.50-1.6*(1-up)-1.5*fall),(0,an,-.16),1)
    so_=m_stone('#141216','#3e3a40','#847e86'); b=[lathe('bs',[(0,0),(.26,0),(.28,.05),(.17,.14),(.13,.46),(0,.48)],so_,28)]; group(b,(-.52,.04,-.6*(1-up)-.8*fall),(0,0,0),1.0)
    k=eo(ramp(f,9.8,12)); 
    for i in range(8): a=i*.785; q=k*(1-fall); rock((.55+math.cos(a)*.32,math.sin(a)*.24-.05,.03),(.08+.05*(i%2))*q+.001,so,i,rot=q,flat=.7)
    chunks(f,9.8,14,5,so,size=(.03,.09),speed=(1.1,2.4),up=(2.0,4.2),src=.3)
def numerals(f): # 57 흐르는 숫자판: 쇠로 된 로마 숫자 Ⅻ 가 솟아 흔들리다 획이 하나씩 쓰러진다
    dk=DK(); em=m_emit('#7ad0ff',.4+2.8*ramp(f,7,10)*(1-ramp(f,12,17)),'#0c2a3c'); so=m_soil(); fall=ei(ramp(f,18,23)); B=[(-.52,.34),(-.52,-.34),(.16,0),(.50,0)]
    for i,(x,ti) in enumerate(B):
        g=back(ramp(f,1+i*.8,6+i*.7),1.1); br=eo(ramp(f,10.2+i*.5,14+i*.5),2); sg=(-1,1,1,1)[i]; H=1.50; o=[cube(dk,(.150,.17,H),(0,0,H/2),bev=.022),cube(em,(.030,.02,H-.24),(0,-.092,H/2),bev=0)]
        if i>=2: o+=[cube(dk,(.30,.18,.09),(0,0,z),bev=.018) for z in (.045,H-.045)]
        c=ti*(1.0) ; 
        g_=group(o,(0,0,-H/2),(0,0,0)); e=node(g_); cz=H/2-1.75*(1-g)-1.7*fall; put(e,(x+(.10*sg*br),.04*(i%2),cz-.0),(0,c+sg*.30*br+.06*math.sin(f*2.4+i)*ramp(f,6,9.6)*(f<10),.0),.94)
    for i in range(12): x=-.95+.16*i; k=eo(ramp(f,1+i%4,6))*(1-fall); rock((x,-.12+.16*(i%2),.02),(.07+.05*(i%3))*k+.001,so,i,rot=k,flat=.65)
    chunks(f,9.8,14,8,so,size=(.03,.09),speed=(1.0,2.2),up=(2.0,4.0),src=.6)
def clocktower(f): # 58 무너지는 탑시계: 작은 시계탑이 솟아 종을 치듯 흔들리고 지붕부터 무너진다
    st=m_stone('#101116','#3a3b42','#80828a'); rf=m_steel('#0c0e14','#2a3040','#6a7488',rust=.1,rough=.4); em=m_emit('#ffc46a',.8+2.8*ramp(f,6,10)*(1-ramp(f,12,17)),'#5a3408'); dk=m_plain('#0a0808',.5); up=eo(ramp(f,1,7),2.2); br=ramp(f,10,18); sh=.045*math.sin(f*3.0)*ramp(f,6,9.8)*(f<10); r=random.Random(5); fall=ei(ramp(f,18.5,23))
    def drop(objs,c,k): # 부서지는 토막: 옆으로 밀리며 떨어진다
        t=max(0,(f-10-k*.8))/16; sg=(-1,1)[k%2]; v=(.55+.25*k)*sg; z,l=fall_at(c[2],.9-.15*k,t,g=3.6,floor=.16); g=piv(objs,c); put(g,(c[0]+v*min(t*1.6,.62)+sh*c[2],c[1]-.10*min(1,t*2),z-1.95*(1-up)-1.2*fall),(t*1.2*sg*.4,(1.7*sg)*min(1,t*2.2),0),1); return g
    B=[cube(st,(.66,.60,.50),(0,0,.25),bev=.02),cube(st,(.76,.70,.09),(0,0,.045),bev=.02),cube(st,(.72,.66,.06),(0,0,.52),bev=.015),extr('dr',[(-.10,.09),(-.10,.30),(0,.43),(.10,.30),(.10,.09)],.03,em,bev=0)]; B[-1].location=(0,-.30,0); group(B,(0,0,-1.95*(1-up)-1.2*fall),(0,sh*.3,0),1)
    M=[cube(st,(.60,.54,.62),(0,0,.86),bev=.02),cube(st,(.72,.66,.07),(0,0,1.19),bev=.015)]
    q=prim('cyl',em,vertices=40,radius=.215,depth=.03,location=(0,-.275,.87)); q.rotation_euler=(math.pi/2,0,0); M.append(q); q=prim('tor',rf,major_radius=.225,minor_radius=.030,location=(0,-.285,.87)); q.rotation_euler=(math.pi/2,0,0); M.append(q)
    for L,w,a in ((.17,.018,f*.9),(.11,.024,f*.12)): h=extr('h',[(-w,-.03),(-w,L*.7),(0,L),(w,L*.7),(w,-.03)],.012,dk,bev=0); h.location=(0,-.300,.87); h.rotation_euler=(0,a,0); M.append(h)
    drop(M,(0,0,.86),1)
    R=[lathe('rf',[(.50,1.22),(.46,1.27),(.26,1.56),(.10,1.88),(.02,2.02),(0,2.04)],rf,4)]; R[0].rotation_euler=(0,0,math.pi/4); R.append(prim('sph',em,radius=.040,location=(0,0,2.05),segments=10,ring_count=8)); 
    for p in R[0].data.polygons: p.use_smooth=False
    for sx in (-1,1):
        for sy in (-1,1):
            q=lathe('pn',[(.085,1.22),(.075,1.34),(.095,1.36),(.03,1.62),(0,1.68)],rf,4); q.rotation_euler=(0,0,math.pi/4); q.location=(sx*.29,sy*.26,0); R.append(q)
            for p in q.data.polygons: p.use_smooth=False
    drop(R,(0,0,1.5),0); chunks(f,9.8,18,5,st,size=(.04,.12),speed=(.9,2.2),up=(1.6,3.8),src=.4)
def pendulum(f): # 59 핏빛 진자: 추 끝에 초승달 날이 달린 진자가 바닥을 스치며 벤다
    st=m_steel('#101216','#4a505a','#c4ccd6',rust=.08,rough=.24); br=BR(); bl=m_liquid('#2a0408','#8a1018','#e0585a',.08); em=m_emit('#ff4a4a',.5+3*ramp(f,7.8,10)*(1-ramp(f,12,17)),'#3a0608'); hv=eo(ramp(f,1,5),2); an=.68*eo(ramp(f,3,6.8),2)-.68*ei(ramp(f,7,10),1.7)-.70*eo(ramp(f,10,13.5),1.8)+.56*ei(ramp(f,13.5,17.5),1.5); fall=ramp(f,18,23); o=[]; L=1.62
    o.append(tube('rd',[(0,0,0),(0,0,-L+.34)],[.040,.048],br,12)); q=prim('sph',br,radius=.135,location=(0,0,-L+.36),segments=22,ring_count=14); o.append(q)
    P=[(math.sin(a)*.70,-L+.50-math.cos(a)*.50) for a in [-1.45+2.9*i/18 for i in range(19)]]; U=[(math.sin(a)*.60,-L+.54-math.cos(a)*.26) for a in [1.42-2.84*i/18 for i in range(19)]]; o.append(extr('bl',P+U,.055,st,bev=.012)); E=[(math.sin(a)*.707,-L+.50-math.cos(a)*.506) for a in [-1.3+2.6*i/18 for i in range(19)]]; I=[(x*.93,z+.030) for x,z in E[::-1]]; o.append(extr('ed',E+I,.066,em,bev=0))
    for k in range(5): a=-.8+.4*k; q=prim('sph',bl,radius=.028+.010*(k%2),location=(math.sin(a)*.70,-.02,-L+.48-math.cos(a)*.53),segments=12,ring_count=8); q.scale=(.8,.8,1.5); o.append(q)
    q=prim('tor',br,major_radius=.075,minor_radius=.024,location=(0,0,.05)); q.rotation_euler=(math.pi/2,0,0); o.append(q)
    group(o,(0,0,1.68),(0,an,.16),.3+.7*hv)
    if 9.5<=f<=17:
        t=(f-9.8)/16
        for i in range(12): r=random.Random(i); v=-r.uniform(.6,2.2); z,l=fall_at(.12,r.uniform(1.0,2.6),max(0,t)); s=r.uniform(.022,.050)*(1-ramp(f,14,17)); q=prim('sph',bl,radius=s,location=(v*min(max(t,0),.5),r.uniform(-.2,.2),max(.03,z)),segments=10,ring_count=8); q.scale=(1.5,.8,.8)
def foghands(f): # 60 안개 시곗바늘: 커다란 두 시곗바늘이 안개 속에 떠올랐다가 내리꽂혀 가위처럼 엇갈린다
    st=m_steel('#14181c','#5c6a72','#dfe8ec',rust=0,rough=.25); em=m_emit('#c8e4ee',.4+2.6*ramp(f,8,10)*(1-ramp(f,12,17)),'#26343a'); br=BR(); up=eo(ramp(f,1,5.5),2); hv=eo(ramp(f,3,7.4),2)*(1-ei(ramp(f,7.8,10),2.2)); jolt=.07*math.exp(-abs(f-10.6)*.8)*(f>=10); fall=ei(ramp(f,17.5,23))
    for s,L,w in ((-1,1.36,.120),(1,1.24,.150)):
        P=[(-w*.45,-.10),(-w*.55,.10),(-w*1.1,L*.52),(-w*.35,L*.66),(-w*.80,L*.76),(0,L),(w*.80,L*.76),(w*.35,L*.66),(w*1.1,L*.52),(w*.55,.10),(w*.45,-.10)]; o=[extr('h',P,.060,st,bev=.016),extr('ln',[(-.012,.04),(-.012,L*.60),(.012,L*.60),(.012,.04)],.078,em,bev=0)]
        q=prim('tor',br,major_radius=.135,minor_radius=.036,location=(0,0,-.22),major_segments=36,minor_segments=12); q.rotation_euler=(math.pi/2,0,0); o.append(q); q=prim('cyl',br,vertices=24,radius=.085,depth=.10,location=(0,0,-.04)); q.rotation_euler=(math.pi/2,0,0); o.append(q)
        a=.60-.16*hv+s*jolt; e=node(group(o,(0,s*.05,0),(0,0,0),1.12)); put(e,(-s*(.60+.10*hv),0,(1.22 if s<0 else 1.12)+.44*hv-1.5*fall),(0,math.pi-s*a,.12),max(.02,up))
OBJ={k:globals()[k] for k in ('gear','hourglass','bell','secondhand','spring','crackdial','sundial','redhour','numerals','clocktower','pendulum','foghands')}
