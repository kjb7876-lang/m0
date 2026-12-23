# 3~8부 밟기·서기 물건 15점
import sys; sys.path.insert(0,'/tmp/r1640/art'); sys.path.insert(0,'/tmp/r1640/sig')
from cutb import *
from lib import *
from kit import tube
WARM='#ffc46a'
def ring(n,R,sy=.9,off=0.0): return [(math.cos(off+T2*i/n)*R,math.sin(off+T2*i/n)*R*sy,off+T2*i/n) for i in range(n)]
def line(mat,P,r=.018,seg=8): return tube('l',P,[r]*len(P),mat,seg)
def casing(mat,dk,at,rot): # 탄피: 바닥 테가 있는 빈 놋쇠 통
    o=lathe('c',[(0,0),(.066,0),(.066,.022),(.052,.030),(.052,.042),(.062,.055),(.060,.27),(.044,.32),(.044,.40),(.036,.40),(.036,.10),(0,.10)],mat,20); o.location=at; o.rotation_euler=rot; return o
def shellgap(p): # 폭격 틈: 젖은 흙에 탄피가 둥글게 박히고 가운데만 비었다
    so=m_soil('#1a1410','#4a382c','#7c6450'); lt=m_soil('#4a382a','#96785a','#c8a884'); br=m_gold('#2a1808','#8e6426','#e8bc62',.30); dk=m_plain('#070504',.9)
    slab(1.14,.12,so,6,.12,sy=.96); slab(.56,.045,lt,9,.10,sy=.94,z=.112)
    r=random.Random(4)
    for i,(x,y,a) in enumerate(ring(11,.84,.92,.2)):
        q=prim('sph',dk,radius=.12,location=(x,y,.118),segments=20,ring_count=8); q.scale=(1,1,.14)
        casing(br,dk,(x,y,.04),(r.uniform(-.34,.34),r.uniform(-.34,.34),a))
def riot(mat,rim,gl,em,at,rz,tilt): # 진압 방패 한 장
    a0,a1=math.radians(-128),math.radians(-52); R=.72; o=[]
    q=lathe('sh',[(R,.0),(R,1.26)],mat,28,a0=a0,a1=a1); s=q.modifiers.new('so','SOLIDIFY'); s.thickness=.045; s.offset=0; o.append(q)
    e=[Vector((math.cos(a0+(a1-a0)*i/20)*R,math.sin(a0+(a1-a0)*i/20)*R,0)) for i in range(21)]
    o.append(tube('r',[v+Vector((0,0,.01)) for v in e]+[v+Vector((0,0,1.25)) for v in e[::-1]]+[e[0]+Vector((0,0,.01))],.036,rim,10))
    w=[(R+.030,.86),(R+.030,1.04)]; q=lathe('w',w,gl,20,a0=a0+.24,a1=a1-.24); s=q.modifiers.new('so','SOLIDIFY'); s.thickness=.02; o.append(q)
    for z in (.84,1.06): o.append(tube('b',[Vector((math.cos(a0+.22+(a1-a0-.44)*i/14)*(R+.04),math.sin(a0+.22+(a1-a0-.44)*i/14)*(R+.04),z)) for i in range(15)],.016,rim,8))
    for z in (.30,.56): q=lathe('k',[(R+.026,z),(R+.026,z+.05)],rim,20,a0=a0+.10,a1=a1-.10); s=q.modifiers.new('so','SOLIDIFY'); s.thickness=.02; o.append(q)
    for v in o: 
        if v.location.length<1e-6: v.location=(0,R,0)
    return group(o,at,(tilt,0,rz))
def ranksgap(p): # 벌어진 틈: 어깨를 맞대던 진압 방패 두 장이 벌어지고 사이로 빛이 든다
    st=m_steel('#101418','#38424a','#8a98a2',rust=.12,rough=.42); rm=m_steel('#0a0b0d','#22272c','#66707a',rust=0,rough=.4); gl=m_plain('#0c1a22',.12,emit='#4a90b0',es=.25); em=m_em(WARM,2.2+1.2*S(p),'#6a4410')
    riot(st,rm,gl,em,(-.70,.06,.05),.42,-.10); riot(st,rm,gl,em,(.70,.06,.05),-.42,-.10)
    fl=m_st('#101113','#2c2e31','#54585c','#7c8084',3.0); q=cube(fl,(2.20,.92,.09),(0,.06,.02),bev=.03); displace(q,.012,3,4)
    for s in (-1,1): line(em,[(s*.24,-.36,.070),(s*.24,.44,.070)],.018)
def threshold(p): # 문턱 밖: 어두운 문틀 위 두 총구가 문턱만 지켜본다
    st=m_st('#101113','#33353a','#686b72','#9a9da4',2.8); ir=IR(.25); dk=m_plain('#040405',.95); em=m_em('#ff3a2a',2.0+1.4*S(p),'#500806'); w=m_em(WARM,1.8+.8*S(p),'#6a4410')
    for s in (-1,1): cube(st,(.26,.34,1.52),(s*.62,.10,.76),bev=.04); cube(st,(.36,.44,.14),(s*.62,.10,.07),bev=.03)
    cube(st,(1.62,.42,.24),(0,.10,1.60),bev=.04); cube(dk,(1.00,.05,1.46),(0,.22,.74),bev=0); cube(st,(1.10,.46,.08),(0,-.02,.04),bev=.025)
    for s in (-1,1): # 총구 달린 눈
        o=[cube(ir,(.10,.10,.14),(0,.02,.10),bev=.01),prim('sph',ir,radius=.135,location=(0,0,0),segments=26,ring_count=16),cy(ir,.050,.26,(0,-.20,-.04),'y',20),tor(ir,.052,.014,(0,-.32,-.04),'y',20),prim('sph',em,radius=.052,location=(0,-.115,.055),segments=16,ring_count=10)]
        group(o,(s*.50,-.16,1.44),(.36,0,-s*.42+.08*math.sin(p*T2)*s))
    line(w,[(-.46,-.27,.045),(.46,-.27,.045)],.018)
def blankdial(p): # 명령 공백: 눈금마다 불이 켜지는 시계판에서 한 조각만 꺼져 비었다
    st=m_st('#15161a','#3c3e46','#747781','#a6a9b2',2.8); br=BR(); fc=m_pale('#4a4236','#8c7f66','#c4b696',.6); dk=m_plain('#0c0a0a',.6); off=m_plain('#3a1210',.5); em=m_em('#ff4030',2.4,'#500806'); w=m_em(WARM,1.6+.9*S(p),'#6a4410'); g0,g1=math.radians(-122),math.radians(-58)
    slab(1.14,.10,st,3,.06,sy=.98); lathe('d',[(0,.10),(.96,.10),(.98,.135),(0,.135)],fc,72); q=tor(br,.985,.045,(0,0,.13),seg=72)
    n=20; P=[(0,0)]+[(math.cos(g0+(g1-g0)*i/n)*.93,math.sin(g0+(g1-g0)*i/n)*.93) for i in range(n+1)]; flatpoly('gap',P,.134,m_pale('#7a6a4a','#c8b488','#f0e2bc',.55),.012)
    for a in (g0,g1): line(w,[(math.cos(a)*.12,math.sin(a)*.12,.150),(math.cos(a)*.92,math.sin(a)*.92,.150)],.016)
    k=int(p*10)%10; ks=[i for i in range(12) if not (g0-.05<=(((math.pi/2-i*T2/12)+math.pi)%T2)-math.pi<=g1+.05)]
    for j,i in enumerate(ks):
        a=math.pi/2-i*T2/12; lit=(j-k)%len(ks) in (0,1,2); L=.22 if i%3==0 else .15; cube(em if lit else off,(L,.052,.022),(math.cos(a)*.78,math.sin(a)*.78,.146),(0,0,a),bev=0)
    for a,L,w0 in ((math.radians(128),.50,.050),(math.radians(24),.64,.034)): o=extr('h',[(-w0,-.10),(-w0,L*.55),(0,L),(w0,L*.55),(w0,-.10)],.022,dk,bev=0); o.rotation_euler=(-math.pi/2,0,a-math.pi/2); o.location=(0,0,.165)
    cy(br,.062,.06,(0,0,.17),'z',24)
def blindnook(p): # 사각지대: 두 벽이 맞물린 구석, 닿지 못하고 끊긴 연결선
    st=m_st('#101216','#32363e','#666c76','#989ea8',2.6); ir=IR(.3); rb=m_plain('#0a0a0d',.5,spec=.5); cu=m_gold('#2a1208','#8a4420','#e09a60',.4); fl=m_st('#1c1c1e','#4c4c50','#85858a','#b4b4b8',3); em=m_em('#5ab4ff',(2.4 if (p*8)%2<1 else .5),'#123a66'); w=m_em(WARM,1.6+.8*S(p),'#6a4410')
    e=group([cube(st,(1.30,.20,1.34),(.65,.10,.67),bev=.035),cube(st,(.20,1.30,1.34),(.10,.65,.67),bev=.035),cube(st,(1.36,.28,.10),(.66,.10,1.38),bev=.025),cube(st,(.28,1.36,.10),(.10,.66,1.379),bev=.025),cube(st,(.34,.34,.16),(.10,.10,1.40),bev=.03)],(0,.62,0),(0,0,math.radians(-135)))
    slab(.60,.05,fl,5,.05,sy=.80)
    for i,(x,y,l) in enumerate(((-.66,-.10,.66),(-.34,.22,.44),(.30,.26,.54),(.60,-.04,.38))): # 벽 위에서 늘어진 끊긴 선
        sw=.05*math.sin(p*T2+i); y=.338-abs(x); c=spline([(x,y+.20,1.45),(x,y+.06,1.48),(x,y-.075,1.38),(x+sw*.4,y-.09,1.40-l*.55),(x+sw,y-.10,1.40-l)],34); tube('c',c,.040,rb,14); d=(Vector(c[-1])-Vector(c[-3])).normalized(); tor(cu,.043,.012,c[-1]); 
        for k in range(3): a=k*T2/3; line(cu,[c[-1],Vector(c[-1])+d*.09+Vector((math.cos(a)*.028,math.sin(a)*.028,0))],.010,6)
    line(w,[(math.cos(a)*.50,math.sin(a)*.40-.01,.062) for a in [math.radians(200+i*7) for i in range(21)]],.016)
def citygate(p): # 성문 앞: 두 망루 사이 아치문, 쇠창살이 올라가 있다
    st=m_st('#15130f','#423c34','#7c7264','#b0a490',2.8); ir=IR(.4); dk=m_plain('#040404',.95); w=m_em(WARM,2.0+1.0*S(p),'#6a4410')
    for s in (-1,1):
        lathe('t',[(0,0),(.40,0),(.40,.10),(.33,.16),(.31,1.20),(.38,1.28),(.38,1.42),(0,1.42)],st,28,at=(s*.80,.06,0))
        for k in range(8): a=k*T2/8+.2; cube(st,(.13,.12,.16),(s*.80+math.cos(a)*.31,.06+math.sin(a)*.31,1.49),(0,0,a),bev=.015)
        cube(w,(.055,.03,.18),(s*.80-.02*s,-.262,.86),bev=0); cube(st,(.12,.05,.05),(s*.80-.02*s,-.265,.74),bev=.01)
    A=[math.radians(180-i*180/18) for i in range(19)]; R=.42; P=[(-.60,0),(-.60,1.24),(.60,1.24),(.60,0),(R,0),(R,.56)]+[(math.cos(a)*R,.56+math.sin(a)*R) for a in A[::-1][1:-1]]+[(-R,.56),(-R,0)]
    extr('w',P,.34,st,bev=.02).location=(0,.08,0); cube(dk,(.90,.04,1.02),(0,.23,.50),bev=0)
    for k in range(5): cube(st,(.17,.30,.12),(-.42+.21*k,.08,1.30),bev=.015)
    for i in range(9): a=math.radians(180-i*22.5); cube(st,(.15,.40,.11),(math.cos(a)*(R+.055),.06,.56+math.sin(a)*(R+.055)),(0,-a,0),bev=.014)
    for i in range(5): x=-.30+.15*i; h=math.sqrt(max(0,R*R-x*x)); line(ir,[(x,-.02,.56+h),(x,-.02,.60)],.020); q=prim('cone',ir,radius1=.032,radius2=0,depth=.10,location=(x,-.02,.555),vertices=12); q.rotation_euler=(math.pi,0,0)
    line(ir,[(-.36,-.02,.70),(.36,-.02,.70)],.018); cube(st,(.94,.50,.05),(0,-.16,.025),bev=.015)
def sidewalk(p): # 보도: 보행 신호등과 노란 점자 블록이 있는 턱
    cn=m_st('#26272a','#5c5e62','#93959a','#bcbec2',3.0); ye=m_plain('#a8842a',.65); ir=IR(.15); bk=m_plain('#0c0d0f',.5); off=m_plain('#3a100c',.35); gr=m_em('#4affa0',2.2+1.0*S(p),'#0c5a34'); wh=m_plain('#9a9c9e',.7)
    cube(cn,(1.96,.98,.16),(0,.02,.08),bev=.03); cube(wh,(1.96,.07,.165),(0,-.445,.082),bev=.02)
    for i in range(4):
        x=-.51+.34*i; cube(ye,(.32,.32,.03),(x,-.20,.172),bev=.01)
        for a in range(4):
            for b in range(4): q=prim('sph',ye,radius=.026,location=(x-.105+.07*a,-.305+.07*b,.186),segments=12,ring_count=8); q.scale=(1,1,.6)
    x=.70; cy(ir,.045,1.46,(x,.24,.88),'z',20); lathe('b',[(0,.16),(.11,.16),(.10,.24),(.05,.28),(0,.28)],ir,24,at=(x,.24,0)); o=[cube(bk,(.40,.20,.74),(0,0,0),bev=.03)]
    for z,m in ((.17,off),(-.17,gr)): o+= [cy(m,.125,.03,(0,-.105,z),'y',32,.004),visor(.142,.13,bk,at=(0,-.10,z))]
    group(o,(x-.10,.16,1.44),(0,0,-.16))
def flute(p): # 피리 소리: 이끼 낀 바위 위 뼈피리 하나
    st=m_st('#12140f','#3a4030','#6c7458','#9aa27e',2.6); bn=m_pale('#6a5a3e','#c0ab82','#ece0c0',.42); dk=m_plain('#120c06',.9); br=m_gold('#2a1608','#7a4a1e','#c88a48',.4); w=m_em('#d8e07a',1.4+1.0*S(p),'#4a5016')
    slab(.98,.26,st,8,.14,sy=.72); L=1.44; n=40; o=[]; P=[(-L/2+L*i/n,0,.03*math.sin(math.pi*i/n)) for i in range(n+1)]; R=[.075+.030*math.exp(-(i/2.6)**2)+.045*math.exp(-((n-i)/4.0)**2) for i in range(n+1)]; o.append(tube('f',P,R,bn,28))
    for i in range(6): q=prim('sph',dk,radius=.028,location=(-.30+.14*i,-.045,.085+.03*math.sin(math.pi*(.29+.097*i))-.004),segments=14,ring_count=8); q.scale=(1.1,.9,.5); o.append(q)
    q=cube(dk,(.09,.05,.03),(-.56,-.035,.090),bev=.01); o.append(q)
    for x in (-.46,.52): 
        for k in (-1,0,1): o.append(tor(br,.084,.014,(x+.026*k,0,.012),'x',28))
    group(o,(0,-.02,.36+.012*math.sin(p*T2)),(.10,-.06,.30),1.12)
    for s,q in ((-1,.40),(1,.36)): rock((s*.42,s*.12,.24),.13,st,3+s,rot=s,flat=.6)
def emptypath(p): # 빈 길목: 여섯 검이 할퀸 자국 한가운데 멀쩡히 남은 디딤돌
    st=m_st('#141519','#3a3d44','#6f737c','#a2a6ae',2.8); lt=m_st('#3a3834','#86827a','#bab6ac','#e2dfd6',2.8); dk=m_plain('#030304',.95); ed=m_st('#4a4c52','#8e9198','#c4c7cc','#ecedf0',3); w=m_em(WARM,1.4+.8*S(p),'#6a4410')
    slab(1.16,.12,st,11,.09,sy=.96)
    N=7; P=[(math.cos(T2*i/N+.2)*.42*(1+.08*math.sin(i*5)),math.sin(T2*i/N+.2)*.39*(1+.08*math.cos(i*3))) for i in range(N)]; o=flatpoly('c',P,.110,lt,.055); bevel(o,.018,3)
    line(w,[(x*1.10,y*1.10,.124) for x,y in P+P[:1]],.013)
    for k in range(6): # 검 자국: 바깥에서 가운데로 파고들다 멈춘 홈
        a=T2*k/6+.32; u=Vector((math.cos(a),math.sin(a)*.95,0)); v=Vector((-u.y,u.x,0)).normalized(); A=u*1.02+v*.12+Vector((0,0,.122)); B=u*.58-v*.10+Vector((0,0,.122)); C=[A.lerp(B,i/20) for i in range(21)]; W=[.050*math.sin(math.pi*(i+.4)/21)**.55*(1.15-i/34) for i in range(21)]
        q=tube('g',C,W,dk,10); q.scale=(1,1,1); e=tube('e',[c+v*(W[i]*1.05)+Vector((0,0,.004)) for i,c in enumerate(C)],[.35*x+.002 for x in W],ed,8)
def sandpath(p): # 모래 길: 돌 물길을 따라 검은 모래가 흘러간다
    st=m_st('#16140f','#443e33','#7e7563','#b0a68e',2.8); dk=m_plain('#0a0806',.95); br=BR(); w=m_em('#e8b45a',1.6+.8*S(p),'#5a3c10')
    sd=M('sand'); v=coords(sd); n=nz(sd,v,46,3,.7); n2=nz(sd,v,5,4,.5); m_=sd.math('ADD',sd.math('MULTIPLY',n,.6),sd.math('MULTIPLY',n2,.4)); finish(sd,sd.ramp(m_,[(.36,hx('#1c1610')),(.52,hx('#5a4832')),(.68,hx('#b0946a'))]),.75,m_,.5,dist=.02,spec=.2)
    o=[]; H=1.06; W=.40
    o.append(cube(dk,(H*2,W*2,.08),(0,0,.05),bev=.01))
    nx,ny=90,18; V=[];Fc=[]
    for j in range(ny+1):
        for i in range(nx+1):
            x=-H+.02+(2*H-.04)*i/nx; y=-W+2*W*j/ny; z=.125+.050*(1-(y/W)**2)+.018*math.sin((x*3.2+abs(y)*3.0)*math.pi-p*T2)*(1-(y/W)**4)+.010*math.sin(x*11-y*7-2*p*T2); V.append((x,y,z))
    for j in range(ny):
        for i in range(nx): a=j*(nx+1)+i; Fc.append((a,a+1,a+nx+2,a+nx+1))
    o.append(obj('sd',V,Fc,sd))
    for s in (-1,1):
        for k in range(5): q=cube(st,(.405,.19,.22),(-H+.215+.42*k,s*(W+.07),.11),(0,0,.02*((k*7+s)%3-1)),bev=.03); displace(q,.014,4,k+s*3); o.append(q)
        o.append(line(w,[(-H+.06,s*(W+.07),.226),(H-.06,s*(W+.07),.226)],.012))
    group(o,(0,0,0),(0,0,math.radians(24)))
def ordergap(p): # 명령의 틈: 지시가 새겨진 청동판 둘 사이로 바닷빛 틈이 열렸다
    br=m_gold('#1e1408','#665026','#b8965a',.42); b2=m_gold('#120c06','#44341a','#8a6e3c',.5); dk=m_plain('#04100e',.9); sea=m_em('#4ae0c0',1.9+1.1*S(p),'#0c4a44'); inl=m_plain('#1c130a',.7); o=[]
    o.append(cube(dk,(2.0,1.42,.06),(0,0,.03),bev=.02))
    for s in (-1,1):
        o.append(cube(br,(.80,1.38,.15),(s*.60,0,.095),bev=.035)); o.append(cube(b2,(.64,1.20,.03),(s*.60,0,.166),bev=.012))
        for k in range(5): o.append(cube(inl,((.46,.34,.46,.40,.26)[k],.050,.014),(s*.60-.03,.40-.20*k,.184),bev=0))
        for x in (-1,1):
            for y in (-1,1): o.append(cy(br,.036,.03,(s*.60+x*.345,y*.635,.172),'z',16,.006))
    n=24; o.append(tube('s',[(.020*math.sin(i*.9+p*T2),-.66+1.32*i/n,.075) for i in range(n+1)],[.085]*(n+1),sea,12)); o[-1].scale=(1,1,.5)
    group(o,(0,0,0),(0,0,math.radians(-14)))
def recordcopy(p): # 기록 사본: 집게판에 물린 출입 기록과 검은 도장
    wd=m_wood('#20140c','#583a24','#9a744c'); pp=m_paper('#a09070','#d8ccae','#f2ead4'); ir=m_steel('#1a1c1f','#6a7278','#d0d8dc',rust=.05,rough=.28); ink=m_plain('#231c18',.8); rd=m_em('#d02a22',.5+.4*S(p),'#7a1612'); rb=m_plain('#1a0c0a',.5); w2=m_wood('#1a0e08','#5a3018','#a8683a')
    o=[cube(wd,(1.02,1.36,.06),(0,0,.03),bev=.025)]; q=cube(pp,(.86,1.14,.018),(0,-.05,.070),bev=.004); o.append(q); o.append(cube(pp,(.86,1.14,.010),(.03,-.07,.058),(0,0,-.05),bev=.003))
    o.append(cube(ir,(.46,.12,.06),(0,.58,.095),bev=.02)); q=tor(ir,.075,.018,(0,.66,.11),seg=28); o.append(q)
    for k in range(7): o.append(cube(ink,((.62,.54,.62,.46,.58,.62,.34)[k],.022,.006),(-.05-(.62-(.62,.54,.62,.46,.58,.62,.34)[k])/2,.36-.11*k,.081),bev=0))
    o.append(tor(rd,.125,.016,(.24,-.42,.084),seg=32)); o.append(cube(rd,(.15,.026,.010),(.24,-.42,.084),(0,0,.5),bev=0))
    g=group(o,(-.16,.0,.02),(0,0,.16),1.0)
    s=[lathe('st',[(0,0),(.155,0),(.155,.05),(.13,.07),(.055,.15),(.050,.22),(.10,.32),(.105,.38),(.06,.44),(0,.45)],w2,30),lathe('sr',[(0,-.03),(.148,-.03),(.148,.004),(0,.004)],rb,30)]; group(s,(.70,-.30,.04),(.0,.0,0),1.12)
def statement(p): # 진술서: 열린 서랍 속, 뒤집지 못한 종이 한 장과 펜
    wd=m_wood('#1c100a','#54331e','#9a6a42'); w2=m_wood('#120a06','#38200f','#6e4626'); br=BR(); pp=m_paper('#a89878','#e0d4b6','#f6eeda'); ink=m_plain('#211a17',.8); pn=m_plain('#0c0e14',.25,spec=.7); w=m_em(WARM,1.1+.6*S(p),'#6a4410'); o=[]
    o+= [cube(w2,(1.50,1.02,.05),(0,0,.05),bev=.01),cube(wd,(1.66,.09,.46),(0,-.54,.23),bev=.025),cube(wd,(1.50,.06,.34),(0,.50,.20),bev=.015)]+[cube(wd,(.06,1.00,.34),(s*.74,0,.20),bev=.015) for s in (-1,1)]
    o+= [cube(w2,(1.42,.02,.28),(0,-.592,.23),bev=.012),lathe('kb',[(0,0),(.05,0),(.035,.04),(.075,.09),(.075,.12),(0,.14)],br,24)]; o[-1].rotation_euler=(math.pi/2,0,0); o[-1].location=(0,-.60,.23)
    P=[cube(pp,(.92,.70,.016),(0,0,0),bev=.004)]+[cube(ink,((.66,.70,.58,.70,.40)[k],.020,.006),(-(.70-(.66,.70,.58,.70,.40)[k])/2,.22-.11*k,.011),bev=0) for k in range(5)]
    o.append(group(P,(-.10,.02,.36),(.16,-.03,.10+.01*math.sin(p*T2)))); q=[tube('pn',[(-.30,0,0),(.22,0,0),(.30,0,0)],[.034,.034,.026],pn,18),tube('nb',[(.30,0,0),(.36,0,0),(.43,0,0)],[.024,.018,.003],br,14),tor(br,.036,.010,(.06,0,0),'x',22),cube(br,(.22,.012,.016),(-.17,0,.040),bev=0)]
    o.append(group(q,(.36,-.16,.44),(0,.10,.72))); o.append(line(w,[(-.70,-.485,.455),(.70,-.485,.455)],.011)); group(o,(0,.04,0),(0,0,-.10))
def nameplates(p): # 신도의 이름: 지워지다 만 이름패 셋
    st=m_st('#120f12','#38323a','#6e6670','#a29aa4',2.8); wd=m_wood('#160b08','#42241a','#86543a'); br=BR(); ink=m_em('#ffcf8a',1.6+1.0*S(p),'#8a6430'); dk=m_plain('#0c0706',.85); gone=m_plain('#2c1a14',.8)
    cube(st,(1.86,.72,.12),(0,.02,.06),bev=.03); cube(st,(1.62,.52,.12),(0,.04,.17),bev=.025)
    for i,(x,h,m) in enumerate(((-.52,.84,3),(0,1.04,4),(.52,.84,2))):
        W=.19; P=[(-W,0),(-W,h-.12),(-W*.72,h-.02),(0,h+.03),(W*.72,h-.02),(W,h-.12),(W,0)]; a=[extr('n',P,.10,wd,bev=.018),cube(br,(.50,.24,.08),(0,0,.04),bev=.02),extr('i',[(-W*.70,.13),(-W*.70,h-.15),(0,h-.08),(W*.70,h-.15),(W*.70,.13)],.02,dk,bev=.004)]; a[-1].location=(0,-.050,0)
        for k in range(4): # 이름 자리: 위는 금빛으로 남고 아래로 갈수록 지워져 패인 자국만 남는다
            z=h-.25-.135*k; a.append(cube(ink if k<m-1 else gone,(.20,.016,.075),(0,-.062,z),bev=.006)) if z>.20 else None
        group(a,(x,.05,.23),(-.04,0,(.10,0,-.10)[i]))
def memoryshards(p): # 기억 조각: 무늬가 다른 벽돌 조각이 이음새의 빛으로 다시 맞물린다
    r=random.Random(12); pal=[('#1c1012','#5a3034','#9a6460'),('#10141a','#34465a','#6c8aa0'),('#18140c','#5a4a2c','#a08c5c'),('#121214','#46464c','#8c8c94')]; ms=[m_st(a,b,c,c,2.8) for a,b,c in pal]; em=m_em('#8fd0ff',1.7+1.1*S(p),'#1c4a78'); inl=m_plain('#0e0c10',.8)
    slab(1.10,.07,em,2,.05,sy=.94); pts=[(0,0)]+[(math.cos(T2*i/5+.3)*.55,math.sin(T2*i/5+.3)*.52) for i in range(5)]+[(math.cos(T2*i/8+.1)*1.02,math.sin(T2*i/8+.1)*.95) for i in range(8)]
    def cell(i): # 보로노이 칸을 반평면으로 잘라 낸다
        P=[(math.cos(T2*k/40)*1.12,math.sin(T2*k/40)*1.05) for k in range(40)]; x0,y0=pts[i]
        for j,(x1,y1) in enumerate(pts):
            if j==i: continue
            mx,my,nx,ny=(x0+x1)/2,(y0+y1)/2,x1-x0,y1-y0; L=math.hypot(nx,ny); d=lambda q:((q[0]-mx)*nx+(q[1]-my)*ny)/L+.026; Q=[]
            for a,b in zip(P,P[1:]+P[:1]):
                da,db=d(a),d(b)
                if da<=0: Q.append(a)
                if da*db<0: t=da/(da-db); Q.append((a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t))
            P=Q
            if not P: return None
        return P
    for i in range(len(pts)):
        P=cell(i)
        if not P or len(P)<3: continue
        h=.10+.035*math.sin(p*T2+i*1.9)*(0 if i==0 else 1)*.5+r.uniform(0,.03); o=flatpoly('b',P,.05,ms[i%4],h); bevel(o,.016,2); cx,cy_=pts[i]; z=.05+h+.004; k=i%4
        d=.085 if i else .10
        if k==0: [line(inl,[(cx-.15,cy_+d*q,z),(cx+.15,cy_+d*q,z)],.010,6) for q in (-1,0,1)]
        elif k==1: [line(inl,[(cx+d*q,cy_-.12,z),(cx+d*q,cy_+.12,z)],.010,6) for q in (-1,0,1)]
        elif k==2: [cy(inl,.024,.012,(cx+d*u,cy_+d*v_,z),'z',12,0) for u in (-1,0,1) for v_ in (-1,0,1)]
        else: [line(inl,[(cx-.14,cy_-.06+d*q,z),(cx,cy_+.02+d*q,z),(cx+.14,cy_-.06+d*q,z)],.010,6) for q in (-1,0,1)]
OBJ={'shellgap':(shellgap,2.72,(0,0,.12)),'ranksgap':(ranksgap,2.75,(0,0,.58)),'threshold':(threshold,2.6,(0,0,.80)),'blankdial':(blankdial,2.66,(0,0,.08)),'blindnook':(blindnook,2.7,(0,0,.74)),'citygate':(citygate,2.75,(0,0,.72)),'sidewalk':(sidewalk,2.7,(0,0,.82)),
 'flute':(flute,2.35,(0,0,.24)),'emptypath':(emptypath,2.72,(0,0,.08)),'sandpath':(sandpath,2.75,(0,0,.08)),'ordergap':(ordergap,2.6,(0,0,.08)),'recordcopy':(recordcopy,2.2,(.06,0,.16)),'statement':(statement,2.4,(0,0,.24)),'nameplates':(nameplates,2.45,(0,0,.60)),'memoryshards':(memoryshards,2.72,(0,0,.08))}
