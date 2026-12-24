"""R1802 검은 실의 외부 신호 — 2D 원화(r1395/058) 그대로의 입체. 앞 +Z, 1 m = 원화 200 화소, x=0 = 원화 260 칸, 바닥 = 원화 474 줄.
놋쇠 고리 안에 검은 실로 매달린 유리구슬, 그 속의 보랏빛 뇌와 번개. 고리는 앞뒤로 두께가 있고 구슬 뒤에는 살이 뻗은 놋쇠 뚜껑이 덮인다.
앞을 보는 면은 앞 원화, 뒤를 보는 면은 뒤 원화를 비추고, 옆을 보는 좁은 면은 원화에서 뜬 놋쇠로 칠한다."""
from lib import *
from swt import SW,S as AS,B as AB
from proj import View,orth,texpos,at
rs=np.random.RandomState(1802);R=Rig();M=Model();A_=R.add;pi=math.pi
_tube=tube
def tube(M,C,r,W,*a,**k):return _tube(M,C,r,W if callable(W) else (lambda t,W=W:W),*a,**k)
E_=lambda x,y,z=0.:V((x-260)/200,(474-y)/200,z)
# ================= 원화 투영 =================
VF,VB=View(AS,0,0),View(AB,180,0);VW={'F':VF,'B':VB};PX={'F':(200.,260.,-0.,0.),'B':(200.,253.,0.,0.)};PX={'F':(200.,260.,200.,474.),'B':(200.,253.,200.,474.)}
ALL=[[(0,90),(511,90),(511,470),(0,470)]]
OR=[(196+4,232),(212,212),(240,198),(270,196),(300,206),(320,232),(328,262),(322,296),(304,318),(280,330),(248,330),(218,314),(202,292),(196,262)]
MED=[[(140,200),(140,150),(190,150),(192,196)],[(116,300),(172,300),(178,350),(120,352)],[(344,300),(400,300),(400,352),(342,350)]]
CLP=[[(128,212),(176,216),(174,262),(150,272),(128,262)],[(330,190),(380,190),(380,245),(340,245)],[(160,310),(204,310),(204,352),(164,364)],[(322,312),(348,312),(362,345),(348,366),(320,342)]]
VF.lay('ring',ALL,[OR]+MED+CLP,soft=8);VB.lay('ring',ALL,[],soft=8)
VF.lay('all',ALL,[OR],soft=8);VB.lay('all',ALL,[],soft=8)
CLAW=[[(180,228),(203,228),(200,252),(220,258),(220,270),(200,268),(200,300),(180,290)],[(320,240),(345,240),(345,300),(322,296),(326,272),(316,262)],[(236,334),(240,322),(256,326),(264,304),(268,296),(275,298),(278,316),(294,326),(294,336),(266,356)],[(262,190),(276,204),(281,218),(290,216),(287,196),(300,196),(262,180)]]
VF.lay('claw',[(CLAW[0]),CLAW[1],CLAW[2],CLAW[3]],[],soft=6);VF.lay('orb',[OR],CLAW,soft=10,patch=(-22,-16));VB.lay('dome',[[(196,212),(262,196),(328,214),(332,270),(316,320),(262,336),(206,318),(190,268)]],[],soft=8)
VB.L['claw']=VB.L['all'];VF.L['dome']=VF.L['all']
def side(name='brass',s=.12,lo=.30,g=1.):
    """앞뒤를 보지 않는 면은 투영이 번지므로 원화에서 뜬 놋쇠로 칠한다"""
    t=SW[name].astype(np.float32)*g;h,w=t.shape[:2];tr=lambda a:1-np.abs((a%2)-1)
    def f(c,q,n,H,W):
        m=cv2.remap(t,(tr(q[...,2]/s+.5)*(w-1)).astype(np.float32),(tr((q[...,0]+q[...,1]*1.3)/.5)*(h-1)).astype(np.float32),cv2.INTER_LINEAR);b=np.clip((np.abs(n[...,2])-lo)/.25,0,1)[...,None];return c*b+m*(1-b)
    return f
def pj(lay='all',g=1.,ao=.45,top=.45,fn=None,pw=4.,T=None):M.parts[-1]['paint']=orth(M.parts[-1],VW,lay,T or PX,g=g,ao=ao,top=top,pw=pw,fn=fn or side())
# ================= 뼈대 =================
OC=E_(262,265,.05)
A_('root',V(0,0,0),V(0,.1,0));A_('fr',E_(256,282),E_(256,180),'root');A_('orb',OC,OC+V(0,.3,0),'fr');A_('cr',E_(260,176),E_(260,112),'fr')
MC={'mA':(167,176,24.5),'mB':(149,325,28.5),'mC':(370,325,27.5)}
for k,(x,y,_) in MC.items():A_(k,E_(x,y),E_(x,y,.1),'fr')
PD={'pA':(199,372),'pB':(262,390),'pC':(317,372)}
for k,(x,y) in PD.items():A_(k,E_(x,y),E_(x,y+40),'fr')
FR={'fr':1.}
# ================= 큰 고리 =================
def band(cx,cy,rx,ry,hw,hd,n=56,z=0.,tag='ring',W=FR,horiz=False,wob=0.):
    sec=[(-1,-.55),(-.7,-1),(.7,-1),(1,-.55),(1,.55),(.7,1),(-.7,1),(-1,.55),(-1,-.55)];P=np.zeros((n+1,9,3));O=np.zeros_like(P)
    for i in range(n+1):
        a=2*pi*(i%n)/n;c,s=math.cos(a),math.sin(a);k=1+wob*math.sin(9*a)
        for j,(u,v) in enumerate(sec):
            if horiz:P[i,j]=E_(cx,cy,z)+V((rx+u*hw)*c/200,v*hd,(ry+u*hw)*s/200);O[i,j]=V(c*u,v*1.2,s*u)
            else:P[i,j]=E_(cx+(rx+u*hw*k)*c,cy-(ry+u*hw*k)*s,z+v*hd);O[i,j]=V(c*u,s*u,v)
    M.add(P,W,Paint('brass'),O,True,1.3,tag,nb=.3)
band(254.5,281,98,101,9.5,.052,wob=.05);pj('ring',1.06)
band(258,357,41,41,7,.026,n=36,tag='low',horiz=True);M.parts[-1]['paint']=Paint(['brass2','brass'],len_=.5,wid=.09,gain=1.05,ao=.6,top=.6,grain=.05)
for x0,y0,x1,y1,x2,y2 in ((222,357,212,348,204,350),(232,346,222,338,206,338),(294,357,304,350,312,352),(284,346,296,338,310,340)):   # 고리와 받침 고리를 잇는 살
    tube(M,[E_(x0,y0,.02),E_(x1,y1,.02),E_(x2,y2+8,.0)],[.018,.014,.020],FR,Paint('brass',len_=.3,wid=.08,around=1,grain=.05,ao=.6),nu=5,nv=6,up=Z,tag='web')
# ================= 꼭대기와 차양 =================
def lathe(x,pts,W,z=0.,nu=12,tag='lathe',lay='all',g=1.05,sq=1.):
    P=np.zeros((len(pts),nu+1,3));O=np.zeros_like(P);T=np.array([[0,p[1]] for p in pts],float)
    for i,(y,r) in enumerate(pts):
        for j in range(nu+1):a=2*pi*(j%nu)/nu;P[i,j]=E_(x+math.sin(a)*r,y,z+math.cos(a)*r*sq/200);O[i,j]=V(math.sin(a),0,math.cos(a))
        O[i]+=V(0,.7 if i<2 else (-.4 if i>len(pts)-3 else 0),0)
    M.add(P,W,Paint('brass'),O,True,1.25,tag,nb=.15);pj(lay,g,fn=side(lo=.12))
lathe(260,[(111,.5),(116,5),(123,10.5),(129,11.5),(135,7),(138,4.5),(140,11),(143,12),(147,8),(149,10),(153,17),(158,22.5),(161,22),(164,17),(168,19),(173,24)],{'cr':1.},tag='crown')
def hood(rows,W,tag,g=1.05):
    P=np.array([cat(np.array(r,float),np.linspace(0,len(r)-1,13)) for r in rows]);O=np.zeros_like(P);c=E_(258,240,0)
    P=np.concatenate([P,P[::-1]*1.+0],0);k=len(rows);O[:]=0;Oo=np.array([nz(p-c) for p in P.reshape(-1,3)]).reshape(P.shape);P[k:]-=Oo[k:]*.022;O=np.concatenate([Oo[:k],-Oo[k:]],0);P=np.concatenate([P,P[:1]],0);O=np.concatenate([O,O[:1]],0)
    M.add(P,W,Paint('brass'),O,False,1.2,tag);pj('all',g,fn=side(lo=.22))
arc=lambda s,z:[E_(258-s*48,208,z),E_(258-s*43,192,z),E_(258-s*26,178,z),E_(258,171,z),E_(258+s*26,178,z),E_(258+s*44,190,z),E_(258+s*52,204,z)]
hood([arc(1.,-.17),arc(1.02,-.06),arc(1.02,.06),arc(1.,.19)],FR,'hood')
for z,r in ((.20,.021),(-.18,.018)):tube(M,arc(1.0,z),[r*.6,r,r*1.1,r,r*.6],FR,Paint('brass'),nu=6,nv=16,up=Z,tag='rib');pj('all',1.1,fn=side(lo=.15))
# ================= 유리구슬과 뒤 뚜껑 =================
OR_=V(.322,.345,.322)
def ball(rad,t0,t1,nv,nu,sgn=1):
    P=np.zeros((nv,nu+1,3));O=np.zeros_like(P)
    for i,t in enumerate(np.linspace(t0,t1,nv)):
        for j in range(nu+1):a=2*pi*(j%nu)/nu;d=V(math.sin(t)*math.cos(a),math.sin(t)*math.sin(a),math.cos(t)*sgn);P[i,j]=OC+d*rad;O[i,j]=d
    return P,O
P,O=ball(OR_,.0,pi*.56,11,26);M.add(P,{'orb':1.},Paint('leg1'),O,True,1.9,'orb')
def glass(Pg):
    b=VF.L['orb'][0]
    def f(o,H,W,hm,wm,r):
        d=nz((texpos(Pg,H,W)-OC)/OR_);t=np.arccos(np.clip(d[...,2],-1,1));k=.62*np.sin(np.minimum(t,pi/2))+.38*np.clip(t/(pi*.52),0,1);h=np.hypot(d[...,0],d[...,1])+1e-6;c=at(b,263.+d[...,0]/h*k*61.,264.-d[...,1]/h*k*65.)
        l=c@np.array([.3,.59,.11],np.float32);e=np.clip((t/(pi/2)-.86)/.16,0,1)[...,None];c=c*(1.12+.10*np.clip((l-120)/80,0,1)[...,None]);return np.clip(c*(1-.45*e),0,255)
    return f
M.parts[-1]['paint']=Paint('leg1',fn=glass(P),grain=0,ao=.12,top=.10)
P,O=ball(OR_*1.05,.0,pi*.50,8,28,-1)
for j in range(29):P[1:,j]=OC+(P[1:,j]-OC)*(1+.030*(j%2))
P[0:2]+=V(0,0,-.03);M.add(P,{'orb':1.},Paint('leg1'),O,True,1.2,'dome');M.parts[-1]['paint']=orth(M.parts[-1],{'B':VB},'dome',{'B':PX['B']},g=1.05,ao=.4,top=.4,fn=side(lo=.10))
tube(M,[OC+V(math.cos(a)*OR_[0]*1.035,math.sin(a)*OR_[1]*1.035,-.02) for a in np.linspace(0,2*pi,17)],[.017]*17,{'orb':1.},Paint('brass',len_=.6,wid=.07,around=1,grain=.05,ao=.4,gain=.95),nu=5,nv=33,up=Z,tag='rim')
def on(x,y,off=.012):
    p=E_(x,y);d=(p-OC)/OR_;h=math.hypot(d[0],d[1]);d[2]=math.sqrt(max(0,1-h*h));q=OC+(d if h<=1 else V(d[0],d[1],0))*OR_;return q+nz(V(d[0],d[1],d[2]+.05))*off
def claw(pts,r):tube(M,[on(x,y) for x,y in pts],[v/200 for v in r],{'orb':1.},Paint('brass'),nu=6,nv=3*len(pts),up=Z,flat=.8,tag='claw');pj('claw',.92,fn=side(lo=.08),T={'F':PX['F']})
claw([(198,234),(196,248),(192,262),(194,278),(199,294)],[1,4,6.5,4.5,.8]);claw([(190,263),(203,262),(217,262)],[5,3.6,2.2]);claw([(327,246),(331,256),(333,264),(331,276),(327,290)],[1,3.5,5.5,4,.8]);claw([(334,264),(327,264),(321,265)],[4.5,3.5,4])
claw([(245,331),(258,331),(270,325),(281,330),(290,329)],[2.5,4.5,7,4.5,2.5]);claw([(270,328),(270,315),(270,301)],[6,4.5,2]);claw([(268,328),(266,342),(263,353)],[6,4.5,.8])
tube(M,[E_(262,184,.20),on(272,190,.03),on(281,202,.018),on(284,215,.014)],[.022,.026,.020,.003],FR,Paint('brass'),nu=6,nv=10,up=Z,tag='hook');pj('claw',.92,fn=side(lo=.08),T={'F':PX['F']})
# ================= 별 새긴 원판 =================
_s=side(lo=.20)
def coin(c,q,n,H,W):
    """원판 얼굴은 별 무늬가 작은 화면에서도 서도록 명암을 세운다"""
    l=(c@np.array([.3,.59,.11],np.float32))[...,None];return _s(c*np.clip((l-92)*1.55+84,14,240)/(l+1e-3),q,n,H,W)
for k,(x,y,r) in MC.items():
    pr=[(0,-.052),(r*.30,-.052),(r*.33,-.040),(r*.70,-.036),(r*.78,-.050),(r*.95,-.044),(r,0),(r*.95,.044),(r*.78,.052),(r*.72,.034),(0,.034)];P=np.zeros((len(pr),25,3));O=np.zeros_like(P)
    for i,(q,z) in enumerate(pr):
        for j in range(25):a=2*pi*(j%24)/24;P[i,j]=E_(x+math.cos(a)*q,y-math.sin(a)*q,z);O[i,j]=V(math.cos(a)*q/r,math.sin(a)*q/r,z*40)
    M.add(P,{k:1.},Paint('brass'),O,True,2.8,'medal');bx=346 if k=='mA' else (351 if k=='mB' else 155);by=183 if k=='mA' else 322
    pj('all',1.0,ao=.25,fn=coin,T={'F':PX['F'],'B':(200.*r/25,(bx if k=='mA' else (512-150 if k=='mB' else 512-361))+200*r/25*P[0,0,0],200.*r/25,by+200*r/25*P[0,0,1])})
    q=E_(x,y);o=nz(E_(254,281)-q);tube(M,[q+o*(r*.9/200),q+o*((r+9)/200)],[.034,.030],FR,Paint('brass',len_=.2,wid=.08,around=1,ao=.5),nu=6,nv=3,up=Z,tag='neck')
# ================= 뿔 모양 장식 =================
def horn(pts,r,flat=.62,z=0.,lay='all',W=FR,nv=None):tube(M,[E_(x,y,z) for x,y in pts],[v/200 for v in r],W,Paint('brass'),nu=6,nv=nv or 3*len(pts),up=Z,flat=flat if flat<=1 else 1.,tag='horn');pj(lay,1.04,fn=side(lo=.12))
horn([(153,160),(142,171),(138,186),(141,200),(148,210)],[6,7.5,6.5,4,.6]);horn([(236,176),(221,172),(213,162),(216,152),(227,146)],[8,8,6,4,.6]);horn([(222,184),(207,188),(200,186),(197,178)],[5,5.5,4,.6])
horn([(292,180),(308,183),(320,182),(324,172),(314,162)],[6,7.5,6.5,4.5,.6]);horn([(318,182),(325,186),(326,191)],[4,3,.6],nv=5)
horn([(156,280),(142,283),(129,282),(121,276),(118,266)],[8,6.5,5.5,4,.6]);horn([(124,282),(124,294),(132,303)],[4.5,5,5],nv=7);horn([(154,300),(144,292),(140,284)],[6,4.5,3],nv=6)
horn([(172,352),(159,356),(160,366),(170,376),(183,381)],[7,7,6.5,4,.6]);horn([(160,360),(151,363)],[4,.6],nv=4);horn([(342,354),(354,356),(352,366),(344,376),(333,381)],[7,7,6.5,4,.6]);horn([(354,360),(362,363)],[4,.6],nv=4)
horn([(350,240),(357,250),(366,260),(377,263),(386,259)],[5,6,5,3.5,.6]);horn([(358,254),(362,268),(366,282),(378,290),(384,302)],[5,4.5,5,4.5,5]);horn([(352,290),(364,284)],[6,4],nv=4)
# ================= 이끼 낀 집게와 용수철, 검은 실 =================
def clamp(pts,r):
    tube(M,[E_(x,y,.035) for x,y in pts],[v/200 for v in r],FR,Paint('olive'),nu=6,nv=3*len(pts),up=Z,flat=1.,tag='clamp',dens=1.2,tip=.5);pj('all',1.10,fn=side('olive',lo=.12),T={'F':PX['F']})
def coil(a,b,r,z=.045):
    n=22;tube(M,[E_(*a,z),E_((a[0]+b[0])/2,(a[1]+b[1])/2,z),E_(*b,z)],[r/200]*3,FR,Paint('spring',len_=.16,wid=.1,around=1,grain=0,ao=.3,top=.6,gain=1.15),nu=8,nv=n,up=Z,tag='coil',dens=1.4,bump=lambda th,t:np.full(len(th),.86+.16*math.cos(t*(n-1)*pi)),tip=.3)
clamp([(166,226),(154,218),(143,234),(136,249),(142,260),(150,263)],[6.5,6.5,4.5,5,5,6]);clamp([(340,204),(344,198),(355,203),(368,211),(371,222),(362,234)],[7,7.5,5,5.5,5,4]);clamp([(177,316),(186,315)],[6.5,7.5]);clamp([(166,352),(172,343),(184,340),(195,339)],[8,8,6,6.5]);clamp([(349,316),(341,315)],[6.5,7.5]);clamp([(357,350),(352,341),(340,339),(330,339)],[8,8,6,6.5])
coil((163,239),(152,255),9.5);coil((347,225),(359,214),8.);coil((185,320),(194,334),9.);coil((340,320),(333,334),9.)
def wire(a,b,sag=.02):
    p,q=E_(*a,.05),on(*b,.004);tube(M,[p,(p+q)/2+V(0,-sag,0),q],[.0065,.0055,.0065],lambda t:{'fr':1-t,'orb':t} if 0<t<1 else ({'fr':1.} if t<=0 else {'orb':1.}),Paint('wire',len_=.4,wid=.03,around=1,grain=0,ao=.3,gain=.8),nu=4,nv=9,up=Z,tag='wire')
for a,b in (((169,238),(203,226)),((169,240),(197,250)),((168,242),(196,268)),((344,224),(318,219)),((344,226),(324,236)),((345,228),(330,254)),((178,312),(197,284)),((194,322),(212,311)),((199,336),(234,328)),((348,312),(328,284)),((332,322),(314,311)),((327,336),(294,329))):wire(a,b)
# ================= 아래 추 =================
SP=[(368,3),(376,4),(384,4),(390,6.5),(398,9.5),(401,8),(404,5.5),(411,4.5),(417,2.6),(423,.4)]
lathe(199,SP,{'pA':1.},tag='pend',sq=.9);lathe(317,SP,{'pC':1.},tag='pend',sq=.9);lathe(262,[(366,1),(376,5),(384,5),(396,8),(402,13.5),(405,8),(412,7),(419,10),(423,8),(431,5),(440,2.5),(449,.4)],{'pB':1.},tag='pend',sq=.9)
horn([(236,388),(246,391),(255,401),(262,403)],[5,5.5,5,5]);horn([(289,388),(279,391),(270,401),(262,403)],[5,5.5,5,5])
