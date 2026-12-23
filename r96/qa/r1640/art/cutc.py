# 사몽·역행·엔딩 대면 물건 15점
import sys; sys.path.insert(0,'/tmp/r1640/art'); sys.path.insert(0,'/tmp/r1640/sig')
from cutb import *
from cut12 import head,m_goo
from floor12 import flatpoly,slab
E_=lambda t:t.to_track_quat('Z','Y').to_euler()
from mathutils import Matrix as MX
PO=lambda:m_plain('#ddd3c0',.26,spec=.6)
PAPER=lambda:m_paper('#8a7a5e','#c9b993','#e6dabd')
INK=lambda:m_plain('#15100f',.6)
def sheet(mat,w,h,loc,rot=(0,0,0),curl=.05,seed=1,nx=18,ny=22): # 살짝 말린 종이 한 장(x-y 평면)
    V=[];F=[]
    for j in range(ny+1):
        for i in range(nx+1):
            u,v=i/nx-.5,j/ny-.5; z=curl*(4*u*u*abs(u)*2+3*v*v*abs(v))+.012*math.sin(u*7+seed)*math.cos(v*6+seed*2); V.append((u*w,v*h,z))
    for j in range(ny):
        for i in range(nx): a=j*(nx+1)+i; F.append((a,a+1,a+nx+2,a+nx+1))
    o=obj('ph',V,F,mat); q=o.modifiers.new('so','SOLIDIFY'); q.thickness=.010; return put(o,loc,rot)
def shz(x,y,w,h,curl,seed): u,v=x/w,y/h; return curl*(4*u*u*abs(u)*2+3*v*v*abs(v))+.012*math.sin(u*7+seed)*math.cos(v*6+seed*2)
def inkbar(mat,bw,bh,x,y,sh): # 종이 굴곡을 그대로 따라가는 인쇄 자국. sh=(종이 w,h,curl,seed)
    nx,ny=16,4; V=[];F=[]
    for j in range(ny+1):
        for i in range(nx+1): X,Y=x+(i/nx-.5)*bw,y+(j/ny-.5)*bh; V.append((X,Y,shz(X,Y,*sh)+.009))
    for j in range(ny):
        for i in range(nx): a=j*(nx+1)+i; F.append((a,a+1,a+nx+2,a+nx+1))
    o=obj('ink',V,F,mat); q=o.modifiers.new('so','SOLIDIFY'); q.thickness=.004; return o
def knot(mats,c,R,r,seed=0,n=130): # 세잎 매듭 세 가닥
    P=[]
    for i in range(n+1): t=i/n*T2; P.append(Vector(((math.sin(t)+2*math.sin(2*t))*R/3,-.42*R*math.sin(3*t),(math.cos(t)-2*math.cos(2*t))*R/3)))
    o=[tube('k',[q+Vector((math.cos(i*.5+k*T2/3)*r,math.sin(i*.5+k*T2/3)*r,math.sin(i*.42+k*T2/3)*r)) for i,q in enumerate(P)],r*1.05,mats[k%len(mats)],10,cap=False) if 0 else tube('k',[q+Vector((math.cos(i*.5+k*T2/3)*r,math.sin(i*.5+k*T2/3)*r,math.sin(i*.42+k*T2/3)*r)) for i,q in enumerate(P)],[r*1.05]*(n+1),mats[k%len(mats)],10,cap=False) for k in range(3)]
    return group(o,c)
def teapot(p): # 찻주전자: 뚜껑이 들리고, 집안의 검은 실이 모두 모인 매듭이 속에서 비어져 나온다
    po=PO(); gd=BR(); th=m_plain('#0b090b',.42,spec=.6); em=m_em('#ff2a3c',.5+.7*S(p),'#a01424'); dk=m_plain('#050304',.9)
    pk=m_plain('#8a3340',.4,spec=.4)
    for k in range(5): # 시든 장미 무늬
        a=math.radians(-90+34*(k-2)); d=Vector((math.cos(a),math.sin(a),0)); [setattr(q,'scale',(1,1,.16)) for q in ()]
        for j in range(5): t=j*T2/5+.3; u=Vector((-math.sin(a),math.cos(a),0)); q=prim('sph',pk,radius=.040,location=d*.545+u*math.cos(t)*.040+Vector((0,0,.60+.115+math.sin(t)*.040))-d*.012,segments=14,ring_count=8); q.scale=(.9,.9,.9)
    lathe('b',[(0,.10),(.26,.10),(.28,.14),(.24,.19),(.44,.34),(.55,.56),(.53,.78),(.41,.95),(.31,1.01),(.31,1.05),(.27,1.05),(.27,.98),(.0,.94)],po,64); lathe('ft',[(0,.04),(.32,.04),(.33,.09),(.26,.12),(0,.12)],gd,48)
    tor(gd,.312,.016,(0,0,1.05),seg=56); tor(gd,.548,.012,(0,0,.60),seg=72)
    c=spline([(.46,0,.46),(.70,0,.52),(.80,0,.78),(.96,0,.98)],40); tube('sp',c,[.135-.075*(i/39) for i in range(40)],po,24); o=tor(gd,.064,.014,c[-1]); o.rotation_euler=E_(c[-1]-c[-4])
    c=spline([(-.42,0,.86),(-.72,0,.98),(-.90,0,.74),(-.76,0,.42),(-.46,0,.36)],50); tube('hd',c,[.050+.016*math.sin(math.pi*i/49) for i in range(50)],po,18)
    ld=[lathe('ld',[(.31,0),(.31,.035),(.22,.12),(.07,.17),(.0,.175)],po,48),lathe('kn',[(0,.17),(.045,.175),(.075,.225),(.045,.275),(0,.285)],gd,24),tor(gd,.305,.014,(0,0,.02),seg=48)]; group(ld,(.33,.10,1.20+.02*math.sin(p*T2)),(0,.72,.2))
    knot([th,th,em],(-.06,-.06,1.20+.012*math.sin(p*T2)),.24,.034)
    r=random.Random(3)
    for i,(x,y) in enumerate(((-1.02,-.26),(-.66,-.58),(-.22,-.72),(.26,-.72),(.70,-.52),(1.04,-.16))): # 여섯 사람에게 뻗은 실
        a=math.atan2(y,x); c=spline([(-.06+math.cos(a)*.12,-.04+math.sin(a)*.10,1.17),(math.cos(a)*.34,math.sin(a)*.32,1.075),(math.cos(a)*.62,math.sin(a)*.56,.74),(x*.86,y*.92,.22),(x,y,.05)],44); tube('t',c,[.021]*44,th,8); cy(gd,.045,.07,(x,y,.035),'z',14,.008); tor(em,.026,.008,c[26],seg=16).rotation_euler=E_(c[27]-c[25])
def ringgap(p): # 고리 틈: 되돌아가는 자리에서 벌어진 검은 쇠고리, 끊긴 두 끝이 달아 있다
    ob=m_steel('#07070a','#20222a','#6c7482',rust=.05,rough=.34); br=BR(); em=m_em('#e8f2ff',2.4+2.0*S(p),'#4a6aa0'); red=m_em('#ff3a3a',1.4,'#4a0808'); st=m_st('#121214','#36363a','#6e6c70','#a09c9a',2.8); z0=.94; R=.62
    a0,a1=math.radians(62),math.radians(62+318); o=[]; c=[Vector((math.cos(a)*R,0,math.sin(a)*R)) for a in [a0+(a1-a0)*i/150 for i in range(151)]]
    for k in range(3): o.append(tube('r',[q*(1+.066*math.cos(i*.21+k*T2/3))+Vector((0,.066*math.sin(i*.21+k*T2/3),0)) for i,q in enumerate(c)],[.076*min(1,.25+i/9,.25+(150-i)/9) for i in range(151)],ob,14))
    for a in (a0,a1): q=Vector((math.cos(a)*R,0,math.sin(a)*R)); o.append(prim('ico',em,subdivisions=2,radius=.062,location=q))
    for k in range(9): # 고리를 죄는 놋쇠 띠
        a=a0+.45+(a1-a0-.9)*k/8; q=tor(br,.135,.020,(math.cos(a)*R,0,math.sin(a)*R)); q.rotation_euler=E_(Vector((-math.sin(a),0,math.cos(a)))); o.append(q); 
        if k%2: o.append(prim('sph',red,radius=.030,location=(math.cos(a)*(R),-.150,math.sin(a)*R),segments=12,ring_count=8))
    group(o,(0,0,z0),(0,.05*math.sin(p*T2),0)); g=(a0+a1-T2)/2
    for i in range(5): u=(p+i/5)%1; a=a1-T2+(a0-a1+T2)*u; prim('sph',em,radius=.026*math.sin(math.pi*u)+.002,location=(math.cos(a)*R,0,z0+math.sin(a)*R),segments=12,ring_count=8)
    q,f=slab(.50,.13,st,5,.10); lathe('n',[(.24,.12),(.17,.20),(.20,.30),(0,.30)],br,30)
def roundchair(p): # 빈 의자: 아무도 앉지 않은 의자 하나, 앉는 자리에 배달 봉투와 아직 미지근한 국물 용기
    wd=m_wood('#24170e','#5c402a','#a07c54'); br=BR(); bag=m_paper('#7a5c3a','#b58e5c','#dcb888'); wh=PO(); lid=m_plain('#c23a34',.4,spec=.5); w=m_em('#ffc46a',1.4+1.0*S(p),'#6a4410')
    for x in (-.36,.36): cube(wd,(.085,.085,.62),(x,-.32,.31),(0,.04*(1 if x>0 else -1),0),bev=.015); cube(wd,(.085,.085,1.56),(x,.32,.78),(-.05,0,0),bev=.015)
    cube(wd,(.90,.80,.085),(0,0,.64),bev=.03)
    for z,h in ((1.44,.16),(1.12,.10)): cube(wd,(.74,.05,h),(0,.36+.0,z),(-.05,0,0),bev=.02)
    for x in (-.18,0,.18): cube(wd,(.06,.035,.24),(x,.355,1.27),(-.05,0,0),bev=.01)
    for y in (-.32,.30): cube(wd,(.66,.05,.05),(0,y,.26),bev=.01)
    for x in (-.36,.36): cube(wd,(.05,.58,.05),(x,0,.34),bev=.01)
    # 봉투
    b=cube(bag,(.36,.22,.40),(-.17,.04,.885),(0,0,.12),bev=.012); displace(b,.008,6,2); 
    for s in (-1,1): tube('h',spline([(-.17+s*0-.07,.04+s*.07,1.08),(-.17-.07,.04+s*.075,1.20),(-.17+.07,.04+s*.075,1.20),(-.17+.07,.04+s*.07,1.08)],20),[.012]*20,wd,8)
    lathe('c',[(0,.0),(.125,.0),(.165,.19),(.165,.20),(0,.20)],wh,36,at=(.20,-.12,.685)); lathe('l',[(0,.20),(.180,.20),(.180,.235),(.14,.25),(0,.25)],lid,36,at=(.20,-.12,.685)); tor(w,.166,.012,(.20,-.12,.870),seg=36)
def sealpaper(p): # 교주의 인장: 그을린 기둥에 박힌 호외 한 장과 그 위에 눌린 검붉은 밀랍 인장
    ch=m_wood('#0a0503','#2c1a10','#6a4128'); pa=PAPER(); ik=INK(); wx=m_plain('#7a0c16',.24,spec=.7); wh=m_plain('#a81a26',.22,spec=.8); em=m_em('#ff3a2a',1.0+1.4*S(p),'#6a0a0c'); ir=IR(.3); so=m_soil()
    q=cube(ch,(.34,.28,1.60),(0,.10,.78),bev=.03); displace(q,.020,3,2); q=cube(ch,(1.10,.18,.20),(0,.06,1.42),(0,.04,0),bev=.03); displace(q,.016,3,5)
    for x,z,rz in ((-.30,.10,.5),(.34,.08,-.6)): q=cube(ch,(.62,.16,.15),(x,-.02,z),(0,.10*(1 if x>0 else -1),rz),bev=.03); displace(q,.018,3,int(9+x*3))
    sh=(.86,1.04,.05,2); g=[sheet(pa,.86,1.04,(0,0,0),curl=.05,seed=2),inkbar(ik,.66,.016,0,.44,sh),inkbar(ik,.66,.095,0,.355,sh),inkbar(ik,.29,.30,-.185,.09,sh)]
    for i in range(5): g.append(inkbar(ik,.30,.020,.18,.23-.065*i,sh))
    for i in range(4): g.append(inkbar(ik,.66,.020,0,-.16-.075*i,sh))
    group(g,(0,-.115,.88),(math.pi/2,0,-.03)); [cy(ir,.028,.05,(x,-.15,1.33),'y',14,.006) for x in (-.36,.36)]
    # 밀랍 인장: 흘러 굳은 가장자리, 장미 다섯 겹
    a=[lathe('w',[(0,.0),(.265,.0),(.280,.03),(.255,.062),(.225,.050),(.0,.050)],wx,60)]; displace(a[0],.016,4,3)
    a.append(tube('sp',[Vector((math.cos(t*.23)*(.016+.0030*t),math.sin(t*.23)*(.016+.0030*t),.072-.0004*t)) for t in range(52)],[.024*min(1,(52-t)/6+.2) for t in range(52)],wh,12))
    for i in range(6): t=i*T2/6+.2; s_=prim('sph',wh,radius=.074,location=(math.cos(t)*.165,math.sin(t)*.165,.050),segments=22,ring_count=12); s_.scale=(1.05,.50,.36); s_.rotation_euler=(0,0,t+math.pi/2+.35); a.append(s_)
    a.append(tor(em,.215,.011,(0,0,.056),seg=60)); group(a,(.10,-.150,.66),(math.pi/2,0,0))
    for s in (-1,1): tube('rb',spline([(.10+s*.05,-.165,.46),(.10+s*.11,-.20,.26),(.10+s*.08,-.18,.10)],24),[.030]*24,wx,10)
    stones(7,.42,so,4,(.05,.10))
def turret(p): # 방어 포탑: 세 발 받침 위 쌍열 포, 내 신호에 응하는 청록 눈
    ir=m_steel('#14171a','#48525a','#a8b4bc',rust=.12,rough=.36); dk=m_steel('#08090b','#1e2327','#5c666e',rust=.05,rough=.42); em=m_em('#5af0e0',2.2+1.8*S(p),'#0c4a48'); ye=m_plain('#b8862a',.5); yw=.16*math.sin(p*T2)
    for k in range(3): a=math.radians(-90+120*k); c=[Vector((math.cos(a)*.10,math.sin(a)*.10,.46)),Vector((math.cos(a)*.46,math.sin(a)*.40,.26)),Vector((math.cos(a)*.74,math.sin(a)*.62,.05))]; tube('l',spline(c,14),[.075-.018*(i/13) for i in range(14)],ir,8); cy(dk,.115,.05,(math.cos(a)*.76,math.sin(a)*.64,.025),'z',6,.01)
    lathe('c',[(0,.36),(.20,.36),(.22,.42),(.16,.50),(.16,.64),(.24,.68),(.24,.74),(0,.74)],ir,36); tor(em,.243,.012,(0,0,.71),seg=48)
    g=[cube(ir,(.62,.56,.40),(0,.06,.22),bev=.06),cube(dk,(.44,.10,.26),(0,-.25,.22),bev=.03),cube(ir,(.70,.30,.10),(0,.14,.46),bev=.03),cube(ye,(.632,.10,.05),(0,.20,.12),bev=.006)]
    for s in (-1,1): g+=[cy(ir,.066,.62,(s*.20,-.48,.20),'y',24,.008),cy(dk,.086,.14,(s*.20,-.74,.20),'y',24,.012),cy(dk,.040,.02,(s*.20,-.812,.20),'y',18,0),cube(ir,(.12,.44,.30),(s*.39,.10,.22),bev=.03)]
    g+=[cy(dk,.085,.08,(0,-.31,.26),'y',28,.012),cy(em,.056,.03,(0,-.352,.26),'y',24,0),cube(em,(.20,.012,.022),(0,-.302,.125),bev=0)]; group(g,(0,.02,.74),(-.02,0,-.72+yw),1.04)
def cmdpanel(p): # 검은 명령선: 뒤판이 열린 연산 기계, 멈춘 기록 끝에 억지로 이어 붙은 검은 선 한 줄기
    ir=IR(.3); dk=m_steel('#0a0b0d','#22262b','#626a72',rust=.1,rough=.5); bl=m_em('#6ab8d8',1.1,'#123a4a'); em=m_em('#ff3038',1.0+1.4*S(p),'#7a0a10'); rb=m_plain('#060507',.30,spec=.7); br=BR(); so=m_soil()
    cube(ir,(.92,.50,1.42),(0,.10,.73),bev=.035); cube(dk,(.76,.05,1.20),(0,-.155,.76),bev=.012); cube(ir,(1.02,.58,.09),(0,.10,1.47),bev=.025); cube(ir,(1.00,.58,.08),(0,.10,.04),bev=.02)
    d=[cube(ir,(.40,.03,1.22),(-.20,0,0),bev=.01)]+[cube(dk,(.26,.012,.03),(-.20,-.02,z),bev=0) for z in (.42,.34,.26)]; group(d,(-.42,-.17,.76),(0,0,.95))
    for j in range(4): # 기록 판 네 장: 멈춘 자리까지 푸르다
        z=1.24-.20*j; cube(ir,(.66,.03,.13),(0,-.185,z),bev=.01)
        for i in range(7): cube(bl if j<3 or i<3 else dk,(.05,.012,.055),(-.25+.083*i,-.204,z),bev=0)
    c=spline([(.02,-.21,.64),(.06,-.36,.62),(.20,-.46,.42),(.12,-.52,.16),(-.18,-.56,.07),(-.52,-.50,.06),(-.80,-.30,.06),(-1.02,-.34,.08+.03*S(p))],110)
    for k in range(3): tube('k',[q+Vector((math.cos(i*.30+k*T2/3)*.040,math.sin(i*.30+k*T2/3)*.040,math.cos(i*.24+k*T2/3)*.030)) for i,q in enumerate(c)],[.050*min(1,(109-i)/22+.12) for i in range(110)],rb,12)
    for i in (18,40,62,84): o=tor(em,.088,.016,c[i],seg=28); o.rotation_euler=E_(c[i+1]-c[i-1])
    cy(br,.10,.05,(.02,-.205,.64),'y',24,.01); tor(em,.105,.012,(.02,-.23,.64),'y',30)
def saintmask(p): # 성자의 가면: 작은 탁자 위에 놓인 맑고 깨끗한 얼굴, 이마에서 갈라진 금 하나
    po=m_plain('#e9e0d2',.30,spec=.6); dk=m_plain('#0b0809',.85); wd=m_wood('#1c120c','#4c3524','#8c6c4a'); gd=BR(); em=m_em('#ffdf9a',1.4+1.0*S(p),'#6a4a14'); cl=m_plain('#3a1418',.7,spec=.2)
    lathe('t',[(0,.60),(.56,.60),(.58,.63),(.58,.67),(.55,.69),(0,.69)],wd,60); lathe('p',[(0,0),(.30,0),(.30,.05),(.12,.12),(.075,.24),(.10,.40),(.20,.58),(0,.60)],wd,36)
    lathe('c',[(0,.693),(.42,.693),(.43,.70),(.42,.71),(0,.71)],cl,48)
    from mathutils import Euler; rot=Euler((-.30,0,.16)).to_matrix(); O=Vector((0,.05,1.13)); o=head(O,.40,po,dk,rot,calm=True)
    # 눈은 감겼다: 짙은 눈 자리 대신 얇은 눈꺼풀 선
    for q in [x for x in bpy.context.scene.objects if x.type=='MESH' and x.name.startswith('Sphere')]: bpy.data.objects.remove(q)
    for s in (-1,1): tube('e',[O+rot@Vector((s*.40*(.17+.20*i/12),-.40*(.86-.10*(i/12)),.40*(.10-.05*math.sin(math.pi*i/12)))) for i in range(13)],[.012*math.sin(math.pi*(i+.6)/13.2) for i in range(13)],dk,8)
    c=[O+rot@(Vector((.03+.03*math.sin(i*1.7),0,0))+Vector((0,-.40*math.cos((i/11)*1.1-.9)*.98-.012,.40*1.12*math.sin(1.25-(i/11)*1.0)))) for i in range(12)]
    tube('cr',c,[.012*(1-i/12)+.002 for i in range(12)],dk,6)
    g=[lathe('nb',[(0,.0),(.50,.0),(.54,.014),(.54,.030),(.50,.040),(0,.036)],gd,72),tor(em,.455,.011,(0,0,.042),seg=72)]
    for a in range(20): t=a*T2/20; g.append(cube(gd,(.13,.014,.012),(math.cos(t)*.36,math.sin(t)*.36,.042),(0,0,t),bev=.003))
    e=group(g,O+rot@Vector((0,.19,.05)),(0,0,0)); e.rotation_euler=(rot@MX.Rotation(math.pi/2,3,'X')).to_euler(); cy(gd,.030,.42,(0,.30,.86),'z',14,.006)
def ledgercloth(p): # 식탁보: 공실 장부로 짠 천이 상을 덮고 바닥까지 흘러내렸다. 접시 하나와 금속 계급장
    wd=m_wood(); po=PO(); gd=BR(); ed=m_em('#ffb85a',.8+.8*S(p),'#8a5a18'); rd=m_plain('#8a1a1c',.6); ik=m_plain('#3a2c22',.7)
    cl=m_paper('#8c7f66','#cbbf9f','#ece2c6')
    for x in (-.70,.70):
        for y in (-.30,.42): cube(wd,(.11,.11,.80),(x,y,.40),bev=.015)
    # 천: 위는 평평하고 앞으로 늘어지며 주름진다
    nx,ny=80,46; V=[];Fc=[]; sw=.018*math.sin(p*T2)
    def P(u,v):
        x=(u-.5)*1.92; 
        if v<.45: return Vector((x,.52-v/.45*.98,.845))
        k=(v-.45)/.55; f=math.sin(u*T2*5.5+.6)*.055*k+math.sin(u*T2*2.2)*.03*k; e=.05*math.sin(u*T2*3.3+1)+.03*math.sin(u*T2*9); return Vector((x*(1+.03*k),-.46-.05*min(1,k*5)-f-sw*k,.845-(.80+e*.35)*k))
    for j in range(ny+1):
        for i in range(nx+1): V.append(P(i/nx,j/ny))
    for j in range(ny):
        for i in range(nx): a=j*(nx+1)+i; Fc.append((a,a+1,a+nx+2,a+nx+1))
    o=obj('cl',V,Fc,cl); q=o.modifiers.new('so','SOLIDIFY'); q.thickness=.014
    off=Vector((0,-.012,.006))
    for v in (.52,.60,.68,.76,.84,.92): tube('ln',[P(i/60,v)+off for i in range(2,59)],[.0065]*57,ik,6)
    for u in (.16,.38,.62,.84): tube('ln',[P(u,.47+.50*i/20)+off for i in range(21)],[.0065]*21,rd,6)
    tube('eg',[P(i/90,1.0)+Vector((0,-.004,0)) for i in range(91)],[.011]*91,ed,6)
    lathe('pl',[(0,.0),(.14,.0),(.27,.05),(.28,.062),(.14,.022),(0,.018)],po,48,at=(-.34,-.02,.856)); lathe('p2',[(0,.0),(.14,.0),(.27,.05),(.28,.062),(.14,.022),(0,.018)],po,48,at=(.40,.06,.856))
    for i,x in enumerate((.32,.46)): q=[cube(rd,(.15,.09,.02),(0,0,0),bev=.006),cube(gd,(.15,.018,.026),(0,0,.002),bev=0)]+[prim('ico',gd,subdivisions=1,radius=.018,location=(dx,.0,.016)) for dx in (-.04,.04)]; group(q,(x,.05+.03*i,.905+.02*i),(.1,.1*i,.5*i))
def scalebeam(p): # 심판의 저울: 한쪽으로 기운 놋쇠 저울, 무거운 접시에 거울 조각이 얹혔다
    br=m_gold('#20160a','#74581f','#dcb765',.34); dk=m_steel('#0a0b0d','#24282d','#6a7278',rust=.1,rough=.4); st=m_st('#121214','#36363a','#6e6c70','#a09c9a',2.8); mi=m_steel('#3a4450','#aebccc','#f4faff',rust=0,rough=.08); em=m_em('#ff4a3a',1.4+1.6*S(p),'#500a08'); t=.20+.035*math.sin(p*T2); z0=1.42; L=.80
    cube(st,(.80,.56,.13),(0,.02,.06),bev=.035); lathe('p',[(0,.12),(.26,.12),(.26,.17),(.12,.24),(.065,.40),(.085,.72),(.055,.98),(.060,1.30),(.10,1.36),(0,1.38)],br,40)
    cy(dk,.075,.16,(0,0,z0),'y',28,.012); cy(em,.040,.17,(0,0,z0),'y',20,0); lathe('f',[(0,1.48),(.05,1.48),(.075,1.56),(.03,1.62),(0,1.74)],br,20)
    d=Vector((math.cos(t),0,-math.sin(t))); a,b=Vector((0,0,z0))-d*L,Vector((0,0,z0))+d*L; tube('bm',spline([a+Vector((0,0,-.02)),a.lerp(b,.25)+Vector((0,0,.05)),Vector((0,0,z0+.01)),a.lerp(b,.75)+Vector((0,0,.05)),b+Vector((0,0,-.02))],50),[.034+.022*math.sin(math.pi*i/49) for i in range(50)],br,16)
    for q,h in ((a,.60),(b,.60)):
        prim('sph',br,radius=.048,location=q,segments=18,ring_count=12); c=q+Vector((0,0,-h))
        for k in range(3): u=k*T2/3+.5; tube('ch',[q+Vector((0,0,-.02)),c+Vector((math.cos(u)*.255,math.sin(u)*.22,.05))],[.010,.010],dk,6)
        o=lathe('pn',[(0,-.045),(.14,-.035),(.25,.02),(.275,.055),(.262,.058),(.13,-.012),(0,-.022)],br,48,at=c); o.scale=(1,.9,1)
    c=b+Vector((0,0,-.60)); r=random.Random(2)
    for i,(x,y,s,rz) in enumerate(((-.08,-.02,.20,.2),(.09,.03,.17,-.5),(.01,-.09,.14,.9))): q=extr('m',[(-s*.5,-s*.1),(-s*.15,s*.95),(s*.42,s*.6),(s*.5,-s*.1)],.020,mi,bev=.004); put(q,c+Vector((x,y,.0)),(-.25,.15*i-.1,rz))
def contract(p): # 재주문 도장: 빈 서명칸 위로 내려찍히는 커다란 도장
    st=m_st('#131416','#383a3e','#717379','#a2a4a8',2.8); pa=PAPER(); ik=INK(); wd=m_plain('#4a1712',.26,spec=.6); gd=m_gold('#2a1a08','#8a6420','#f0c868',.32); em=m_em('#ff3a2a',2.0+1.8*S(p),'#50080a'); w=m_em('#ffc46a',1.2,'#6a4410'); h=.06*S(p)
    cube(st,(1.10,.72,.12),(0,.02,.06),bev=.035); cube(st,(.74,.44,.40),(0,.06,.30),bev=.03); 
    sh=(.92,.66,.03,1); g=[cube(wd,(1.12,.80,.06),(0,0,0),bev=.02)]; k=[sheet(pa,.92,.66,(0,0,0),curl=.03,seed=1)]
    for i in range(3): k.append(inkbar(ik,.70-.12*(i==2),.020,-.04,.24-.075*i,sh))
    for q in ((0,-.075,.62,.016),(0,-.275,.62,.016),(-.31,-.175,.016,.20),(.31,-.175,.016,.20)): k.append(inkbar(ik,q[2],q[3],q[0],q[1],sh))
    [setattr(o,'location',o.location+Vector((0,0,.054))) for o in k]; g+=k
    group(g,(0,-.02,.58),(.42,0,0))
    a=[lathe('b',[(0,0),(.30,0),(.30,.10),(.26,.14),(.12,.18),(.09,.26),(.085,.42),(.14,.52),(.17,.62),(.13,.72),(0,.75)],wd,48),lathe('r',[(.302,.02),(.318,.03),(.318,.09),(.302,.10)],gd,48),tor(gd,.125,.022,(0,0,.185),seg=36),lathe('u',[(0,-.03),(.27,-.03),(.28,0),(0,0)],gd,48)]
    a+=[tor(em,.20,.018,(0,0,-.034),seg=48),cube(em,(.24,.03,.016),(0,.0,-.036),bev=0),cube(em,(.03,.24,.016),(0,0,-.036),bev=0)] if 0 else [tor(em,.285,.018,(0,0,-.012),seg=60)]
    group(a,(.20,-.02,.98+h),(.42,.0,0))
def floorwire(p): # 조준 명령선: 깨진 승강장 타일 틈에서 들려 올라온 굵은 전선 다발
    tl=m_st('#26282a','#5a5e60','#9a9e9e','#cfd2d0',2.4); dk=m_soil(); rb=m_plain('#08080a',.32,spec=.65); em=m_em('#ff3a30',1.2+1.4*S(p),'#7a0c0a'); cu=m_gold('#2a1208','#8a4420','#e09a60',.4); ye=m_plain('#c08a24',.5); ir=IR(.2); r=random.Random(5)
    q,f=slab(.92,.07,dk,3,.08,sy=.80)
    for i in range(5):
        for j in range(3):
            x,y=(i-2)*.42,(j-1)*.42; 
            if abs(i-2)<=1 and j==1: continue
            if abs(x)>.9 and abs(y)>.3: continue
            e=.30 if (abs(i-2)<=1) else .08; o=cube(tl,(.40,.40,.08),(x+r.uniform(-.015,.015),y,.10+(.05 if e>.2 else 0)),(r.uniform(-.05,.05)+(e if j==2 else -e if j==0 else 0),r.uniform(-.05,.05),r.uniform(-.05,.05)),bev=.014)
    h=.02*math.sin(p*T2); c=[Vector((-.80*math.cos(math.pi*i/109)*(1+.10*math.cos(math.pi*i/109)**2),0,-.05+(.96+h)*math.sin(math.pi*i/109)**.82)) for i in range(110)]
    for k in range(5): tube('w',[q+Vector((0,math.cos(i*.13+k*T2/5)*.080,math.sin(i*.13+k*T2/5)*.080)) for i,q in enumerate(c)],[.062]*110,rb if k!=2 else em if 0 else rb,12)
    tube('lv',[q+Vector((0,-.118,.045)) for q in c[16:94]],[.016]*78,em,8)
    for i in (26,55,84): o=cy(ir,.158,.10,c[i],'z',30,.014); o.rotation_euler=E_(c[i+1]-c[i-1]); o=tor(ye,.160,.016,c[i],seg=36); o.rotation_euler=E_(c[i+1]-c[i-1])
def needlechair(p): # 바늘 의자: 아이 키에 맞춘 교실 의자, 앉는 자리에 바늘이 솟고 등받이에 붉은 실이 걸렸다
    wd=m_wood('#2a1a0e','#6c4a2c','#b48c5c'); ir=m_steel('#101316','#46525c','#a4b2bc',rust=.12,rough=.35); ne=m_steel('#4a5258','#b8c4cc','#ffffff',rust=0,rough=.12); em=m_em('#ff2a3c',.5+.7*S(p),'#a01424')
    for x in (-.36,.36):
        tube('l',spline([(x*1.10,-.40,.03),(x,-.34,.36),(x,-.30,.62)],16),[.036]*16,ir,14); tube('l',spline([(x*1.10,.42,.03),(x,.32,.40),(x,.30,.70),(x*.96,.38,1.38)],26),[.036]*26,ir,14); [prim('sph',m_plain('#0c0c0d',.6),radius=.050,location=(x*1.10,y,.035),segments=14,ring_count=8) for y in (-.40,.42)]
        tube('l',[(x,-.31,.60),(x,.31,.62)],[.032,.032],ir,12)
    q=cube(wd,(.88,.78,.065),(0,0,.67),bev=.028); 
    for z in (1.02,1.26): cube(wd,(.80,.045,.17),(0,.34+.035*(z>1.1),z),(-.12,0,0),bev=.02)
    r=random.Random(8)
    for i in range(4):
        for j in range(3):
            x,y=-.30+.20*i+.05*(j%2),-.24+.22*j; h=.30+.10*((i*3+j*5)%4)/3; q=lathe('n',[(0,0),(.016,.0),(.017,h*.55),(.010,h*.85),(0,h)],ne,10,at=(x,y,.70)); q.rotation_euler=(r.uniform(-.12,.12),r.uniform(-.12,.12),0)
    P=[(-.37,.35,1.30),(-.16,-.05,.98),(.15,.17,1.02),(.37,.36,1.32)]
    c=[]; 
    for a,b in zip(P,P[1:]): c+=[Vector(a).lerp(Vector(b),i/16)+Vector((0,0,-.07*math.sin(math.pi*i/16)+.008*math.sin(p*T2+i))) for i in range(16)]
    tube('t',c,[.018]*len(c),em,8); [tor(em,.045,.012,q,'y',20) for q in (P[0],P[-1])]
def redstroke(p): # 붉은 획: 허공에 한 번에 그은 굵은 붓 자국, 아직 젖어 흐른다
    rd=m_liquid('#3a0408','#a00f18','#f0403a',rough=.16,emit='#c01018',es=.35+.5*S(p),scale=5); em=m_em('#ff6a4a',2.0+1.6*S(p),'#5a0c08'); pa=m_porcelain(0); n=150; r=random.Random(6)
    C=spline([(-.86,0,.34),(-.62,0,1.18),(-.18,0,1.46),(.12,0,1.02),(-.02,0,.62),(.30,0,.40),(.72,0,.74),(.98,0,1.42)],n); K=13
    for k in range(K): # 붓털 결: 나란한 가닥이 한 획을 이룬다
        s=(k/(K-1)-.5)*2; a0=int(4+9*abs(math.sin(k*2.3))); a1=n-int(3+20*abs(math.sin(k*1.7+1))); P=[];W=[]
        for i in range(a0,a1):
            u=i/(n-1); t=(C[min(i+1,n-1)]-C[max(i-1,0)]).normalized(); nr=Vector((-t.z,0,t.x)); w=.165*(math.sin(math.pi*min(1,u*1.05+.10))**.45)*(1-.45*u**2.2); P.append(C[i]+nr*s*w+Vector((0,-.030*math.cos(s*1.4)+.008*math.sin(i*.2+k),0))); W.append((.026+.004*math.sin(k*3))*min(1,(i-a0+1)/7,(a1-i)/9)*(1-.35*u))
        tube('b',P,W,rd,8)
    tube('c',[C[i]+Vector((0,-.062,0)) for i in range(16,n-26)],[.011*math.sin(math.pi*(i+.5)/(n-42)) for i in range(n-42)],em,8)
    for i,(j,l) in enumerate(((34,.30),(58,.42),(92,.26),(112,.34))): # 흘러내린 물감
        q=C[j]+Vector((0,-.02,-.12)); l=l*(.90+.10*math.sin(p*T2+i)); tube('d',[q,q+Vector((0,0,-l*.6)),q+Vector((0,0,-l))],[.024,.013,.016],rd,10); prim('sph',rd,radius=.030,location=q+Vector((0,0,-l)),segments=14,ring_count=10).scale=(1,1,1.4)
    q=flatpoly('pd',[(math.cos(a)*(.46+.06*math.sin(a*3+1)+.03*math.sin(a*7))-.10,math.sin(a)*(.22+.02*math.sin(a*5))) for a in [T2*i/60 for i in range(60)]],.006,rd,.02)
def doorknot(p): # 문 매듭: 혼자 붙들고 있던 작은 문 하나. 손잡이와 문틀을 붉은 실이 칭칭 묶었고 문틈으로 빛이 샌다
    st=m_wood('#1a120d','#4c3626','#947252'); dr=m_wood('#20100e','#5a2c24','#a45c48'); gd=BR(); w=m_em('#ffd08a',2.4,'#8a5a1a'); rs=m_plain('#b01a30',.42,spec=.5); em=m_em('#ff3a54',.5+.8*S(p),'#c02440'); sl=m_st('#141416','#3a3a3e','#747278','#a5a2a4',2.8)
    cube(sl,(1.26,.58,.09),(0,.04,.045),bev=.03)
    for s in (-1,1): cube(st,(.13,.20,1.56),(s*.50,.06,.86),bev=.02)
    cube(st,(1.22,.24,.14),(0,.06,1.66),bev=.03); cube(w,(.86,.02,1.50),(0,.14,.84),bev=0)
    d=[cube(dr,(.84,.07,1.48),(.42,0,0),bev=.015)]+[cube(dr,(.30,.03,h),(x,-.045,z),bev=.018) for x in (.22,.62) for z,h in ((.36,.56),(-.36,.56))]+[cy(gd,.052,.05,(.76,-.06,-.02),'y',22,.008),prim('sph',gd,radius=.062,location=(.76,-.12,-.02),segments=22,ring_count=14)]
    group(d,(-.43,.02,.84),(0,0,-.13-.02*S(p)))
    kx,ky,kz=.34,-.24,.82
    for i,(a,b) in enumerate((((-.56,-.06,1.26),(.56,-.06,.52)),((-.56,-.06,.46),(.56,-.06,1.22)),((-.56,-.06,.88),(.56,-.06,.86)))): tube('s',spline([a,(a[0]*.4+kx*.6,-.17,(a[2]+kz)/2),(kx,ky+.05,kz),(b[0],b[1]-.02,b[2])],40),[.030]*40,rs if i<2 else em,10); [tor(rs if i<2 else em,.10,.028,(q[0]*.90,.06,q[2]),seg=30) for q in (a,b)]
    knot([rs,rs,em],(kx,ky,kz),.20,.030)
    for s in (-1,1): tube('tl',spline([(kx+s*.03,ky-.02,kz-.12),(kx+s*.12,ky-.05,kz-.34),(kx+s*(.09+.02*math.sin(p*T2)),ky-.03,kz-.56)],24),[.030*(1-.35*i/23) for i in range(24)],rs,10)
def wetledger(p): # 젖은 출석부: 물이 밴 책 한 권. 이름들 위를 검은 선 하나가 가로지른다
    pa=m_paper('#6a6a5a','#a8a68e','#d6d2b8'); cv=m_plain('#14201c',.5,spec=.4); ik=m_plain('#26302c',.6); bl=m_plain('#050406',.25,spec=.8); em=m_em('#ff3038',1.8+1.8*S(p),'#50060a'); wd=m_wood('#20150c','#5a3f28','#987452'); wt=m_plain('#5a8088',.05,spec=1.0); ir=IR(.3)
    cube(wd,(1.36,.86,.075),(0,.0,.70),bev=.02); [tube('l',[(x,y,.02),(x*.92,y*.92,.66)],[.040,.040],ir,12) for x in (-.56,.56) for y in (-.32,.34)]; cube(ir,(1.10,.62,.10),(0,.03,.61),bev=.02)
    g=[cube(cv,(1.06,.70,.028),(0,0,0),bev=.01)]
    for s in (-1,1): # 두 쪽: 가운데가 볼록하다
        nx,ny=24,4; V=[];Fc=[]; f=lambda u:.035+.085*math.sin(math.pi*min(1,.16+u*.80))**1.0
        for i in range(nx+1):
            for j in range(ny+1): V.append((s*(.008+i/nx*.485),(j/ny-.5)*.64,f(i/nx)))
        for i in range(nx):
            for j in range(ny): a=i*(ny+1)+j; Fc.append((a,a+1,a+ny+2,a+ny+1) if s<0 else (a,a+ny+1,a+ny+2,a+1))
        o=obj('pg',V,Fc,pa); q=o.modifiers.new('so','SOLIDIFY'); q.thickness=.05; q.offset=-1; g.append(o)
        for k in range(6): y=.24-.092*k; g.append(tube('ln',[(s*(.05+.40*t/10),y,f((.05+.40*t/10)/.485)+.004) for t in range(11)][:(11 if (k*3+s)%4 else 8)],[.0085]*(11 if (k*3+s)%4 else 8),ik,6))
    c=[Vector((-.50+1.0*i/50,.10-.22*(i/50)+.03*math.sin(i*.4),.035+.085*math.sin(math.pi*min(1,.16+abs(-.50+1.0*i/50)/.485*.80))+.022)) for i in range(51)]; g.append(tube('bl',c,[.042*min(1,(i+2)/8,(52-i)/8) for i in range(51)],bl,12)); g.append(tube('be',[q+Vector((0,-.044,.018)) for q in c[7:44]],[.0075]*37,em,6))
    group(g,(0,-.02,.755),(.10,0,-.05))
    for x,l in ((-.47,.17),(-.10,.11),(.36,.21)): # 상판 앞을 타고 흐르는 물
        l*=.92+.08*math.sin(p*T2+x*5); tube('wd',[(x,-.36,.742),(x,-.437,.738),(x,-.446,.70),(x,-.446,.72-l*.6),(x,-.446,.72-l)],[.030,.026,.018,.014,.020],wt,10)
OBJ={'teapot':(teapot,2.55,(0,0,.62)),'ringgap':(ringgap,2.3,(0,0,.80)),'roundchair':(roundchair,2.3,(0,0,.74)),'sealpaper':(sealpaper,2.3,(0,0,.78)),'turret':(turret,2.4,(0,0,.62)),'cmdpanel':(cmdpanel,2.6,(-.10,0,.68)),'saintmask':(saintmask,2.35,(0,0,.92)),'ledgercloth':(ledgercloth,2.5,(0,0,.52)),'scalebeam':(scalebeam,2.6,(0,0,.86)),'contract':(contract,2.3,(0,0,.86)),'floorwire':(floorwire,2.7,(0,0,.44)),'needlechair':(needlechair,2.2,(0,0,.70)),'redstroke':(redstroke,2.5,(.04,0,.78)),'doorknot':(doorknot,2.35,(0,0,.84)),'wetledger':(wetledger,2.2,(0,0,.52))}
