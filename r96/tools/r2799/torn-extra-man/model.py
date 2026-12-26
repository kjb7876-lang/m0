"""R2799 찢긴 호외 속 사람의 잔향 — 신문 사진에서 걸어 나온 1930년대의 사람. 앞 +Z, 오른쪽 -X.
원화(r380 samong-s05-wraith-officer-v2, 옆모습 작은 줄 하나)의 생김새를 이어받아 새로 짓는다: 가르마 머리의 창백한 얼굴, 깃을 세운 긴 외투, 각반과 목 긴 군화, 손에 접은 호외. 외투 밑단은 찢긴 신문지로 풀려 있다."""
import man;from man import *
RG=np.random.RandomState(11)
B=Man(hips=.93,spine=1.03,chest=1.20,neck=1.47,top=1.76,arms={k:((.192,1.405,0.),(.252,1.130,-.030),(.268,.880,.045)) for k in 'RL'},th=(.090,.91,0),kn=(.105,.50,.025),an=(.108,.115,-.02),toe=(.122,0,.165),skirt=(.98,.40,.13,-.15),weapon=(-.271,.825,.062))
M,R=B.M,B.R;WT=w_torso(R);C1,H1={'chest':1.},{'head':1.}
COAT,CO2,TUN,BRE,PUT,BOOT=(70,62,56),(56,49,45),(98,84,60),(92,80,60),(84,72,56),(44,36,31);SKIN,HAIR=(190,168,146),(40,34,32)
B.legs(fab(BRE,1.05,fold=.13,dirt=.2),fab(PUT,1.,fold=.08,weave=.07,dirt=.2),fab(BOOT,1.15,fold=.10),fab((26,23,21)),r=.95)
# 속옷 군복: 앞섶 단추와 허리띠
B.tunic(fab(TUN,1.05,fold=.10,weave=.06),yn=1.47,hem=.84,w=(.066,.140,.176,.172,.154,.148,.166,.184),d=(.066,.094,.120,.126,.112,.106,.120,.136))
for y in (1.38,1.30,1.22,1.14):B.disc(V(0,y,float(np.interp(y,[1.1,1.27,1.385,1.47],[.110,.132,.126,.075]))+.004),Z,Y,(.011,.011),[(0,.006),(.7,.005),(1.,-.002)],WT(V(0,y,.1),0,0),fab((150,126,74),1.1),'btn',nu=8)
B.ribbon([V(math.sin(t)*.168,1.045,.002+math.cos(t)*.124) for t in np.linspace(-np.pi,np.pi,19)],.022,[(math.sin(t),0,math.cos(t)*1.2) for t in np.linspace(-np.pi,np.pi,19)],lambda p,i,j:WT(p,0,0),fab((58,42,32),1.1,fold=.05),'belt',nv=22,th=.010)
B.disc(V(0,1.045,.137),Z,Y,(.030,.026),[(0,.006),(.75,.006),(1.,-.002)],WT(V(0,1.045,.1),0,0),fab((146,122,76),1.05),'btn',nu=10)
B.shell([(0,1.445,.010),(0,1.475,.016),(0,1.505,.022)],[.080,.070,.066],[.080,.072,.068],C1,fab(TUN,.92),'collar',nu=16,nv=5)
B.shell([(0,1.44,.010),(0,1.51,.024),(0,1.565,.034)],[.050,.048,.052],[.054,.052,.058],lambda t:ramp(t,[(.2,'chest'),(.8,'head')]),fab(SKIN,.80,fold=.03),'neck',nu=12,nv=6)
# ---------- 외투: 앞이 열려 자락이 벌어진다 ----------
WK=w_skirt(R,.98,.52,.45);WC=lambda p,i=0,j=0:WT(p,i,j) if p[1]>.98 else WK(p,i,j);co=lambda g=1.:fab(COAT,g,fold=.11,weave=.05,dirt=.2)
ys=[1.465,1.435,1.385,1.27,1.14,1.03,.94,.78,.60,.44];cw=[.080,.160,.206,.208,.196,.194,.206,.236,.262,.284];cd=[.082,.112,.146,.158,.146,.142,.152,.180,.206,.228];cz=[.004,-.004,-.006,-.004,-.004,-.008,-.012,-.022,-.034,-.046]
dl=.35+.65*RG.rand(24)
def cut(P,t,a):
    u=(a+np.pi)/TAU*11;i=np.floor(u).astype(int)%24;h=.16*dl[i]*np.abs((u%1)-.5)*2;k=np.clip((t-.72)/.28,0,1)**1.4;P=P.copy();P[...,1]+=h*k;P[...,0]*=1+.03*np.sin(5*a)*k;return P
B.shell([(0,y,z) for y,z in zip(ys,cz)],cw,cd,WC,co(1.02),'coat',nu=36,nv=20,arc=(.50,TAU-.50),sq=.92,lining=.45,deep=11,drop=cut,bump=lambda th,v:1+.045*np.sin(7*th+1.3*np.sin(2*th))*sm((v-.35)/.5))
for m in (1,-1):   # 앞섶 단과 접힌 깃
    B.ribbon([V(m*.052,1.455,.090),V(m*.088,1.395,.140),V(m*.100,1.27,.146),V(m*.094,1.12,.132),V(m*.100,.98,.128),V(m*.118,.78,.142),V(m*.132,.58,.152)],[.018,.022,.020,.018,.020,.022,.016],[(m*.45,.1,1)]*7,WC,fab(CO2,1.1,fold=.06),'edge',nv=20,th=.010)
    B.ribbon([V(m*.070,1.490,.052),V(m*.112,1.430,.122),V(m*.136,1.350,.146),V(m*.104,1.245,.156)],[.030,.052,.050,.008],[(m*.5,.4,1),(m*.5,.2,1),(m*.5,0,1),(m*.45,0,1)],C1,fab(COAT,1.22,fold=.05),'lapel',nv=11,th=.012)
B.shell([(0,1.445,-.004),(0,1.495,.0),(0,1.545,.006)],[.104,.104,.114],[.098,.098,.108],lambda p,i=0,j=0:{'chest':.85,'head':.15},fab(COAT,1.15,fold=.06),'cocollar',nu=24,nv=6,arc=(.72,TAU-.72),lining=.5)
for k in 'RL':B.sleeve(k,co(1.06),fab(CO2,1.12),r=1.06)
B.hand('R',fab(SKIN,1.05,fold=.03,weave=.01),grip=R.J['sp'],kk=1.12,ax=Z);B.hand('L',fab(SKIN,1.05,fold=.03,weave=.01),kk=1.15,spread=.45,curl=.35)
# ---------- 밑단에서 풀려나온 찢긴 신문지 띠 ----------
for i,a in enumerate(np.linspace(.90,TAU-.90,10)+RG.uniform(-.12,.12,10)):
    s,c=math.sin(a),math.cos(a);L=.15+.21*RG.rand();b=V(s*.262,.60+.03*RG.rand(),-.034+c*.206);o=nz(V(s,.0,c*1.1));q=nz(-Y+o*.18+V(0,0,-.10));P=[b-o*.004,b+q*L*.35+o*.010,b+q*L*.7+o*(.018+.02*RG.rand()),b+q*L+o*(.05+.03*RG.rand())];w=.030+.036*RG.rand();B.ribbon(P,[w*.8,w,w*.95,w*(.25+.6*RG.rand())],[o]*4,WK,newsprint(.95+.1*RG.rand(),2,i),'scrap',nv=8,th=.005)
# ---------- 머리 ----------
HZ=.044;HY=1.523;head(B,H1,HY,face(fab(SKIN,1.10,fold=.0,weave=.01)),hz=HZ)
for m in (1,-1):B.shell([V(m*.080,HY+.125,HZ-.004),V(m*.090,HY+.108,HZ-.006),V(m*.084,HY+.080,HZ+.0)],[.012,.018,.010],[.008,.011,.008],H1,fab(SKIN,1.,fold=.0),'ear',front=X*m,nu=8,nv=4,cap=(.004,.004))
hp=lambda g=1.:fab(HAIR,g,fold=.25,weave=.22)
def hl(P,t,a):P=P.copy();f=np.clip((np.cos(a)-.05)/.5,0,1);P[...,1]+=t**2*(.105*f);P[...,2]-=t**2*.012*f;return P
B.shell([(0,HY+.292,HZ-.018),(0,HY+.283,HZ-.018),(0,HY+.250,HZ-.014),(0,HY+.200,HZ-.012),(0,HY+.150,HZ-.016),(0,HY+.095,HZ-.026)],[.022,.056,.090,.099,.095,.078],[.028,.070,.108,.116,.108,.086],H1,hp(1.1),'hair',nu=26,nv=12,cap=(.006,0),drop=hl,bump=lambda th,v:1+.030*np.sin(9*th+4*v))
for x0,x1,y1,dz,w in ((.022,-.030,.205,.112,.020),(.016,-.062,.190,.096,.020),(.012,-.088,.165,.062,.018),(.030,.062,.200,.100,.018),(.034,.088,.170,.066,.017)):   # 가르마에서 넘긴 앞머리
    B.tube([V(x0,HY+.268,HZ+.060),V(x0*.5+x1*.5,HY+.268,HZ+.098),V(x1*.92,HY+(.262+y1)/2,HZ+dz),V(x1*1.03,HY+y1,HZ+dz*.92)],[w*.8,w,w*.8,.004],H1,hp(1.2),'lock',nu=6,nv=6,flat=.7)
# ---------- 손에 접어 쥔 호외 ----------
h=R.J['sp'];SP={'sp':1.}
for i,(dx,dy,g) in enumerate(((0,0,1.05),(-.012,.012,.92))):
    c=h+V(dx,-.115+dy,.012);U,V_=Z*.088,Y*-.125;N=X;G=np.array([[c+U*u+V_*v+N*.006*(1 if s_ else -1)*(1-max(abs(u),abs(v))**8)+N*.010*math.sin(2.2*v+i) for u in np.linspace(-1,1,5)] for v in np.linspace(-1,1,6) for s_ in (0,)]).reshape(6,5,3)
    M.add(G,SP,newsprint(g,3,20+i),np.broadcast_to(-X,G.shape),False,2.2,'news');M.add(G+X*.007,SP,newsprint(g*.95,3,30+i),np.broadcast_to(X,G.shape),False,2.2,'news')
if __name__=='__main__':print(M.tris(),len(M.parts))
