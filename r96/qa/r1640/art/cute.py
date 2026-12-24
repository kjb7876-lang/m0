# R1644 심사 권고 3: 바닥에 붙어 보이게 다시 만든 물건 셋(문 매듭·장부 식탁보·진술 책상). 26도 돌려 옆면이 보이고 다리와 받침이 바닥에 닿는다
import sys; sys.path.insert(0,'/tmp/r1640/art')
from cutc import *
from floorb import WARM, line
YAW=-26
def turn(): # 만든 것 전부를 바닥 가운데에서 돌린다(빛과 카메라는 그대로)
    e=bpy.data.objects.new('turn',None); bpy.context.scene.collection.objects.link(e)
    for o in list(bpy.context.scene.objects):
        if o is not e and o.parent is None and o.type in ('MESH','CURVE','EMPTY'): o.parent=e
    e.rotation_euler=(0,0,math.radians(YAW)); bpy.context.view_layer.update()
def ringbox(mat,cx,cy,z,w,d,r,tilt=0,n=40): # 네모 기둥을 한 바퀴 감은 줄
    P=[]
    for i in range(n+1):
        a=T2*i/n; c,s=math.cos(a),math.sin(a); k=max(abs(c),abs(s)); q=.72; X=c/k*(1-q)+c*q*1.10; Y=s/k*(1-q)+s*q*1.10; P.append((cx+X*w/2,cy+Y*d/2,z+tilt*X*w/2))
    return tube('rb',P,[r]*(n+1),mat,10,cap=False)
def doorknot(p): # 문 매듭: 혼자 붙들고 있던 작은 문 하나. 문틀째 붉은 실에 묶였고 열린 틈으로 빛이 샌다
    st=m_wood('#1a120d','#4c3626','#947252'); dr=m_wood('#20100e','#5a2c24','#a45c48'); gd=BR(); w=m_em('#ffd08a',2.4,'#8a5a1a'); rs=m_plain('#b01a30',.42,spec=.5); em=m_em('#ff3a54',.5+.8*S(p),'#c02440'); sl=m_st('#141416','#3a3a3e','#747278','#a5a2a4',2.8)
    cube(sl,(1.42,.86,.10),(0,.02,.05),bev=.03); cube(sl,(1.24,.62,.08),(0,.05,.14),bev=.025)
    for s in (-1,1): cube(st,(.15,.40,1.42),(s*.50,.06,.88),bev=.02)
    cube(st,(1.26,.46,.15),(0,.06,1.655),bev=.03); cube(w,(.86,.02,1.36),(0,.20,.86),bev=0)
    d=[cube(dr,(.84,.07,1.36),(.42,0,0),bev=.015)]+[cube(dr,(.30,.03,h),(x,-.045,z),bev=.018) for x in (.22,.62) for z,h in ((.33,.52),(-.33,.52))]+[cy(gd,.052,.05,(.76,-.06,-.02),'y',22,.008),prim('sph',gd,radius=.062,location=(.76,-.12,-.02),segments=22,ring_count=14)]
    group(d,(-.43,.0,.87),(0,0,-.21-.02*S(p)))
    kx,ky,kz=.20,-.34,.86; F=-.165
    for i,(a,b) in enumerate((((-.59,F,1.30),(.59,F,.56)),((-.59,F,.50),(.59,F,1.26)),((-.59,F,.92),(.59,F,.90)))):
        m=rs if i<2 else em; tube('s',spline([a,(a[0]*.4+kx*.6,-.27,(a[2]+kz)/2),(kx,ky+.05,kz),(b[0]*.6+kx*.4,-.27,(b[2]+kz)/2),b],44),[.030]*44,m,10)
        for q in (a,b): ringbox(m,math.copysign(.50,q[0]),.06,q[2],.23,.48,.030,tilt=.12*(1 if i==0 else -1))
    knot([rs,rs,em],(kx,ky,kz),.20,.030)
    for s in (-1,1): tube('tl',spline([(kx+s*.03,ky-.02,kz-.12),(kx+s*.12,ky-.05,kz-.34),(kx+s*(.09+.02*math.sin(p*T2)),ky-.03,kz-.54)],24),[.030*(1-.35*i/23) for i in range(24)],rs,10)
    turn()
def ledgercloth(p): # 장부 식탁보: 공실 장부로 짠 천이 상을 덮었다. 옆자락과 상다리가 보이고, 접시 하나에는 금속 계급장이 놓였다
    wd=m_wood('#1c100a','#54331e','#9a6a42'); po=PO(); gd=BR(); ed=m_em('#ffb85a',.8+.8*S(p),'#8a5a18'); rd=m_plain('#8a1a1c',.6); ik=m_plain('#3a2c22',.7); cl=m_paper('#8c7f66','#cbbf9f','#ece2c6')
    A,B,R,H=.90,.52,.09,.80
    for x in (-.76,.76):
        for y in (-.38,.38): cube(wd,(.13,.13,.72),(x,y,.36),bev=.018); cube(wd,(.17,.17,.07),(x,y,.035),bev=.02)
    for y in (-.38,.38): cube(wd,(1.40,.05,.07),(0,y,.17),bev=.012)
    for x in (-.76,.76): cube(wd,(.05,.70,.07),(x,0,.17),bev=.012)
    N=240; per=[] # 둘레 한 바퀴: 앞 가운데에서 시작해 오른쪽으로
    segs=[((0,-B),(A-R,-B)),('a',A-R,-B+R,-90),((A,-B+R),(A,B-R)),('a',A-R,B-R,0),((A-R,B),(-A+R,B)),('a',-A+R,B-R,90),((-A,B-R),(-A,-B+R)),('a',-A+R,-B+R,180),((-A+R,-B),(0,-B))]; pts=[]
    for g in segs:
        if g[0]=='a': pts+=[(g[1]+R*math.cos(math.radians(g[3]+9*i)),g[2]+R*math.sin(math.radians(g[3]+9*i)),1) for i in range(11)]
        else: (x0,y0),(x1,y1)=g; pts+=[(x0+(x1-x0)*i/40,y0+(y1-y0)*i/40,0) for i in range(41)]
    L=[0]
    for i in range(1,len(pts)): L.append(L[-1]+math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]))
    def at(s):
        t=(s%1)*L[-1]; i=1
        while i<len(L)-1 and L[i]<t: i+=1
        k=(t-L[i-1])/max(1e-6,L[i]-L[i-1]); x=pts[i-1][0]+(pts[i][0]-pts[i-1][0])*k; y=pts[i-1][1]+(pts[i][1]-pts[i-1][1])*k; cx,cy_=max(-A+R,min(A-R,x)),max(-B+R,min(B-R,y)); n=Vector((x-cx,y-cy_,0)); n=n.normalized() if n.length>1e-5 else Vector((0,-1,0)); return Vector((x,y,0)),n,math.exp(-((max(0,abs(x)-A+.30)**2+max(0,abs(y)-B+.30)**2-.18)/.05)**2) if abs(x)>A-.3 and abs(y)>B-.3 else 0
    sw=.012*math.sin(p*T2)
    def P(s,k,off=0):
        q,n,c=at(s); w=T2*s; f=.040*math.sin(13*w+.7)+.018*math.sin(29*w+2)+.6*sw*math.sin(3*w); z=H+.012-(.42+.055*math.sin(7*w+1)+.10*c)*k
        o=.016+.030*min(1,k*6)+(.07+f*1.5)*k**1.2; r=q+n*(o+off); r.z=z+(off if k==0 else 0); return r
    V=[];Fc=[]; ks=[i/26 for i in range(27)]
    for u in (0,.35,.7,.94):
        for i in range(N): q=at(i/N)[0]; V.append(Vector((q.x*u,q.y*u,H+.016)))
    for k in ks:
        for i in range(N): V.append(P(i/N,k))
    for j in range(len(V)//N-1):
        for i in range(N): a,b=j*N+i,j*N+(i+1)%N; Fc.append((a,a+N,b+N,b))
    o=obj('cl',V,Fc,cl); q=o.modifiers.new('so','SOLIDIFY'); q.thickness=.014
    for k in (.22,.38,.54,.70,.86): tube('ln',[P(i/N,k,.008) for i in range(N+1)],[.0072]*(N+1),ik,6,cap=False)
    for s in (-.20,-.10,.0,.10,.20,.31,.37): tube('rl',[P(s,.02+.96*i/24,.009) for i in range(25)],[.0085]*25,rd,6)
    tube('eg',[P(i/N,1.0,.004) for i in range(N+1)],[.013]*(N+1),ed,6,cap=False)
    pl=[(0,.0),(.14,.0),(.27,.05),(.28,.062),(.14,.022),(0,.018)]; z=H+.026; lathe('pl',pl,po,48,at=(-.38,-.02,z)); lathe('p2',pl,po,48,at=(.40,.04,z))
    for i,x in enumerate((.32,.46)): q=[cube(rd,(.15,.09,.02),(0,0,0),bev=.006),cube(gd,(.15,.018,.026),(0,0,.002),bev=0)]+[prim('ico',gd,subdivisions=1,radius=.018,location=(dx,.0,.016)) for dx in (-.04,.04)]; group(q,(x,.03+.03*i,z+.049+.02*i),(.1,.1*i,.5*i))
    turn()
def factdesk(p): # 진술 책상: 자료실의 낮은 책상. 확인서 대신 사실을 적을 종이 한 장과 펜, 반쯤 열린 서랍
    wd=m_wood('#1c100a','#54331e','#9a6a42'); w2=m_wood('#120a06','#38200f','#6e4626'); br=BR(); pp=m_paper('#a89878','#e0d4b6','#f6eeda'); ink=m_plain('#211a17',.8); pn=m_plain('#0c0e14',.25,spec=.7); w=m_em(WARM,1.1+.6*S(p),'#6a4410')
    for x in (-.66,.66):
        for y in (-.36,.36): cube(wd,(.13,.13,.62),(x,y,.31),bev=.018); cube(w2,(.17,.17,.06),(x,y,.03),bev=.015)
    for x in (-.66,.66): cube(w2,(.05,.62,.06),(x,0,.16),bev=.01)
    cube(w2,(1.24,.05,.06),(0,.36,.16),bev=.01)
    cube(w2,(1.34,.74,.22),(0,.0,.53),bev=.015); cube(wd,(1.62,1.00,.075),(0,0,.68),bev=.022)
    g=[cube(wd,(.92,.05,.19),(0,-.15,0),bev=.014),cube(w2,(.86,.30,.02),(0,.0,-.07),bev=.004)]+[cube(w2,(.03,.30,.13),(s*.42,0,-.01),bev=.004) for s in (-1,1)]+[lathe('kb',[(0,0),(.04,0),(.028,.035),(.062,.08),(.062,.105),(0,.12)],br,24)]
    g[-1].rotation_euler=(math.pi/2,0,0); g[-1].location=(0,-.17,0); g.append(cube(pp,(.58,.24,.02),(-.04,.0,-.03),(0,.02,.05),bev=.003)); group(g,(0,-.41,.53))
    P=[cube(pp,(.86,.64,.014),(0,0,0),bev=.004)]+[cube(ink,((.62,.66,.54,.66,.34)[k],.022,.006),(-(.66-(.62,.66,.54,.66,.34)[k])/2,.20-.10*k,.010),bev=0) for k in range(5)]
    group(P,(-.16,.02,.728),(0,0,.09))
    q=[tube('pn',[(-.30,0,0),(.22,0,0),(.30,0,0)],[.032,.032,.024],pn,18),tube('nb',[(.30,0,0),(.36,0,0),(.43,0,0)],[.022,.016,.003],br,14),tor(br,.034,.010,(.06,0,0),'x',22),cube(br,(.20,.012,.014),(-.17,0,.036),bev=0)]
    group(q,(.44+.006*math.sin(p*T2),-.02,.80),(0,.12,2.35))
    lathe('iw',[(0,0),(.095,0),(.105,.03),(.10,.09),(.060,.115),(.060,.135),(.050,.135),(.045,.10),(0,.10)],m_plain('#141a20',.12,spec=.9),30,at=(.60,.30,.718)); tor(br,.056,.010,(.60,.30,.852),seg=28)
    line(w,[(-.79,-.503,.722),(.79,-.503,.722)],.010)
    turn()
def roundchair(p): # 빈 의자(R1645): 아무도 앉지 않은 의자 하나. 살짝 돌아앉아 옆면이 보이고, 해진 방석 위에 배달 봉투와 아직 미지근한 국물 용기가 놓였다
    wd=m_wood('#3a2413','#8a5c36','#d2a273'); w2=m_wood('#24150b','#5e3c22','#9c6e46'); br=BR(); bag=m_paper('#8a683f','#c69c66','#ecca9a'); wh=PO(); lid=m_plain('#cc3e36',.38,spec=.5); cu=m_paper('#3a1512','#742c25','#a14c3e'); w=m_em('#ffc46a',1.5+1.1*S(p),'#6a4410')
    for x in (-.45,.45):
        tube('lf',[(x*1.08,-.45,0),(x,-.41,.34),(x*.98,-.39,.66)],[.052,.066,.070],wd,16); tube('lb',spline([(x*1.10,.50,0),(x,.40,.62),(x*.98,.46,1.12),(x*.90,.56,1.60)],30),[.056+.014*math.sin(math.pi*i/29) for i in range(30)],wd,16)
        tube('sr',[(x*1.02,-.43,.26),(x*1.03,.44,.30)],[.034,.034],w2,12)
    tube('cr',[(-.46,.0,.28),(.46,.0,.28)],[.034,.034],w2,12)
    cube(w2,(.98,.86,.10),(0,.0,.62),bev=.025); cube(wd,(1.10,.98,.070),(0,-.01,.69),bev=.030)
    c=cube(cu,(.94,.80,.11),(0,-.03,.765),bev=.050); displace(c,.012,5,4)
    # 등받이: 굽은 위 판과 살 넷
    for z,h,y in ((1.46,.24,.545),(1.02,.10,.455)):
        for k in range(7): a=(k-3)/3; cube(wd,(.150,.060,h-.03*abs(a)*(h>.2)),(a*.40,y+.035*(1-a*a),z),(-.10,0,-.10*a),bev=.014)
    for x in (-.27,-.09,.09,.27): tube('sp',[(x,.475,1.05),(x*1.02,.560,1.38)],[.026,.026],w2,12)
    b=cube(bag,(.40,.26,.46),(-.20,.08,1.05),(0,0,.16),bev=.012); displace(b,.010,6,2); group([cube(m_paper('#c8bc9c','#efe6cc','#fbf6e4'),(.19,.006,.24),(0,0,0),bev=.002)]+[cube(m_plain('#2a211c',.8),(l,.004,.016),((l-.14)/2,-.005,z),bev=0) for l,z in ((.14,.07),(.12,.03),(.14,-.01),(.08,-.05))],(-.155,-.058,1.08),(0,0,.16))
    for s in (-1,1): tube('h',spline([(-.28,.08+s*.08,1.27),(-.27,.08+s*.09,1.40),(-.13,.08+s*.09,1.40),(-.12,.08+s*.08,1.27)],20),[.014]*20,w2,8)
    lathe('c',[(0,.0),(.140,.0),(.185,.21),(.185,.22),(0,.22)],wh,36,at=(.22,-.14,.815)); lathe('l',[(0,.22),(.205,.22),(.205,.258),(.155,.275),(0,.275)],lid,36,at=(.22,-.14,.815)); tor(w,.187,.013,(.22,-.14,1.022),seg=36)
    turn()
OBJ={'doorknot':(doorknot,2.55,(0,0,.84)),'ledgercloth':(ledgercloth,2.75,(0,0,.46)),'factdesk':(factdesk,2.3,(0,0,.44)),'roundchair':(roundchair,2.65,(0,0,.74))}
