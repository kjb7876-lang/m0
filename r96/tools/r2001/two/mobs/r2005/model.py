"""R2005 긴 뱀의 그림자 — 2D 원화(r1395/063) 그대로의 입체. 앞 +Z. 1 m = 원화 200 화소(앞뒤는 190).
S 자로 몸을 세운 검은 뱀. 등줄기의 해진 흰 능선, 하얗게 빛나는 눈, 화살촉 머리, 뒤로 말려 두 갈래로 갈라지는 가는 꼬리."""
from hum import *
from worm import *
D_='r1395/063-ep1b03-long-snake-shadow';S,T=Art(D_,'walk_side6'),Art(D_,'atk_down6',3);M=Model();pi=math.pi
S.layer('all',[[(10,180),(480,180),(480,470),(10,470)]],soft=5);T.layer('mouth',[[(243,372),(262,392),(294,380),(302,384),(284,420),(268,444),(252,438),(240,404)]],soft=4)
XW=1.55;to3=lambda x,y,w=0.:V(w*XW,(447-y)/200,(x-250)/190)
# 등줄기(꼬리 → 머리): x, y, 옆(m), 반폭(화소)
SP=[(48,226,-.10,1.2),(72,221,-.11,2.0),(100,221,-.12,2.8),(132,215,-.12,3.4),(162,217,-.10,4.2),(183,230,-.06,5.),(187,248,.00,5.6),(172,266,.07,6.6),(138,289,.15,8.4),(108,314,.21,11.),(88,344,.22,16.),(86,374,.17,20.5),(104,405,.05,23.5),(148,420,-.10,24.),(200,424,-.19,24.),(246,415,-.20,23.),(274,392,-.13,23.),(275,364,.00,23.),(252,336,.12,24.5),(236,310,.19,25.5),(251,284,.18,25.),(286,273,.09,24.),(328,271,.02,24.5),(368,281,.0,26.5)]
N=21;Q,L=cr([list(to3(*q[:3]))+[q[3]] for q in SP],N);RR=lambda f:float(np.interp(f,np.linspace(0,1,N),Q[:,3]))/200.
AN=int(np.argmin(Q[:,1]-Q[:,3]/200));Wm=Worm([q[:3] for q in SP],to3,RR,N,AN)
R=Rig();R.add('root',V(0,0,0),V(0,.1,0))
for j in range(N-1):R.add('n%d'%j,Wm.C0[j],Wm.C0[j]+Wm.R0[j][:,2]*.1,'root')
R.add('head',Wm.C0[N-1],Wm.C0[N-1]+V(0,0,.2),'root');hj=to3(380,304);R.add('jaw',hj,hj+V(0,0,.2),'head');R.add('fu',to3(426,310),to3(426,300),'head');R.add('fd',to3(430,311),to3(430,300),'jaw');R.scaled=('fu','fd');NM=['n%d'%j for j in range(N-1)]+['head']
def nw(f):
    x=min(max(f,0),1)*(N-1);j=min(int(x),N-2);t=x-j;t=t*t*(3-2*t);return {NM[j]:1-t,NM[j+1]:t} if 0<t<1 else {NM[j if t<=0 else j+1]:1.}
# 몸통: 원화의 띠를 따라 둥글게
fr=np.r_[np.linspace(0,.40,26)[:-1],np.linspace(.40,1.,64)];nu=20;Dn,_=cr([list(to3(*q[:3]))+list(q) for q in SP],fr);C=Dn[:,:3];px=Dn[:,3:5];hw=Dn[:,6];TT=nz(np.gradient(C,axis=0));tp=nz(np.gradient(px,axis=0));P=np.zeros((len(fr),nu+1,3));G=np.zeros((len(fr),nu+1,2));O=np.zeros_like(P)
for i,f in enumerate(fr):
    s=nz(X-TT[i]*(X@TT[i]));u=np.cross(TT[i],s);n=np.array([tp[i][1],-tp[i][0]])
    for sg in (0,):
        up=S.edge(px[i],n,hw[i]*1.35,'all') or hw[i];dn=S.edge(px[i],-n,hw[i]*1.35,'all') or hw[i];up=np.clip(up,hw[i]*.8,hw[i]*1.2);dn=np.clip(dn,hw[i]*.8,hw[i]*1.2)
    for j in range(nu+1):
        a=TAU*j/nu;ca,sa=math.cos(a),math.sin(a);h=(up if ca>0 else dn);o=u*ca+s*sa;P[i,j]=C[i]+u*(ca*h/200)+s*(sa*hw[i]*1.02/200);q=1-2*(a if a<=pi else TAU-a)/pi;G[i,j]=px[i]+n*((.7*q+.3*ca)*h*.90);O[i,j]=o
def RG(c,H,W,hm,wm,r):
    l=c.mean(2,keepdims=True);b=cv2.GaussianBlur(l,(0,0),6.)[...,None];n=cv2.GaussianBlur(np.random.default_rng(H*7+W).normal(size=(H,W)).astype(np.float32),(0,0),sigmaX=1.1,sigmaY=3.2);n=np.clip(n/n.std(),-2,2)[...,None];d=(c+(l-b)*.8)*(1+.13*n);return np.clip((d-c.mean())*1.12+c.mean(),0,255)
# 그림판은 조각의 길이에 매이므로 몸을 네 토막으로 나눠 칠한다(이음은 같은 점·같은 법선)
CUT=[0,22,42,64,len(fr)-1]
for a_,b_ in zip(CUT,CUT[1:]):
    q=slice(a_,b_+1);M.add(P[q],[[nw(f)]*(nu+1) for f in fr[q]],art([(S,'all',G[q],np.ones(G[q].shape[:2]))],1.19,.38,.35,fn=RG),O[q],True,1. if a_==0 else 1.35,'body')
for q in ([(50,226),(38,227),(24,225)],[(56,224),(42,232),(26,238)]):   # 두 갈래 꼬리 끝
    limb(M,[to3(x,y,-.10+.02*k*(1 if q[2][1]<230 else -1)) for k,(x,y) in enumerate(q)],{'S':(S,'all',[(60,222,2.4),(50,226,2.),(40,227,1.)])},{'n0':1.},front=X,nu=6,nv=5,wide=[.011,.008,.002],deep=[.011,.008,.002],g=1.2,tag='tail',cap=(0,.004))
# 머리: 위턱(정수리·눈썹·주둥이)과 아래턱을 입선에서 나눈다. 표 = x, 위, 아래, 입선, 옆 반폭(m)
HT=[(358,255,299,296,.118),(370,254,306,301,.138),(382,258,312,303.5,.170),(394,262.5,315,306,.176),(406,270,316,308,.152),(418,279,316,309.5,.118),(430,290,316,310.5,.082),(440,300,315.5,311.5,.052),(446,308,314,312,.022)]
HT=cr([(q[0],q[1],q[2],q[3],q[4]*100) for q in HT],1) if 0 else np.array(HT,float);hx=np.linspace(HT[0,0],HT[-1,0],22);H=np.stack([hx]+[np.interp(hx,HT[:,0],HT[:,k]) for k in range(1,5)],1)
hz=lambda x,y,w:V(w,(447-y)/200,(x-250)/190);H1={'head':1.};J1={'jaw':1.}
def shell(top):
    m=13;P=np.zeros((len(H),m,3));G=np.zeros((len(H),m,2));O=np.zeros_like(P)
    for i,(x,t,b,l,w) in enumerate(H):
        for j,a in enumerate(np.linspace(-pi/2,pi/2,m)):
            sa,ca=math.sin(a),math.cos(a);k=np.sign(sa)*abs(sa)**(1.05 if top else .9);v=ca**(1.25 if top else .8);y=l+(t-l)*v if top else l+(b-l)*v;P[i,j]=hz(x,y,k*w*(1. if top else .93));q=.94*v+.02;G[i,j]=(min(x,441),l+((t if top else b)-l)*q);O[i,j]=V(sa,ca if top else -ca,.15)
    return P,G,O
jw=lambda p,i,j:H1 if top_ else ({'jaw':1.} if p[2]>hj[2]-.02 else (lambda q:{'jaw':q,'head':1-q} if 0<q<1 else ({'jaw':1.} if q>=1 else H1))((p[2]-(hj[2]-.10))/.08))
for top_ in (True,False):P,G,O=shell(top_);M.add(P,jw,art([(S,'all',G,np.ones(G.shape[:2]))],1.22 if top_ else 1.12,.25,.35,fn=RG),O,False,1.5,'head' if top_ else 'jaw')
# 입 안: 입천장(어두움)과 아래턱 안쪽(혀)
for top_ in (True,False):
    I=H[5:];m=7;P=np.zeros((len(I),m,3));G=np.zeros((len(I),m,2))
    for i,(x,t,b,l,w) in enumerate(I):
        for j,u in enumerate(np.linspace(-1,1,m)):P[i,j]=hz(x,l+(-1.2 if top_ else 1.0)*(1-u*u)*2,u*w*(.985 if top_ else .915));G[i,j]=(269+u*18*(1-.5*i/len(I)),392+44*i/(len(I)-1) if not top_ else 392+14*i/len(I))
    M.add(P,H1 if top_ else J1,art([(T,'mouth',G,np.ones(G.shape[:2]))],.8 if top_ else 1.25,.2,.2),np.broadcast_to(V(0,-1. if top_ else 1.,0),P.shape),False,1.4,'mouth')
def cone(p,d,L,r,W,g=2.6):
    limb(M,[V(*p),V(*p)+nz(np.asarray(d,float))*L*.55+V(0,0,-.006),V(*p)+nz(np.asarray(d,float))*L],{'S':(S,'all',[(398,297,2),(400,298,2),(401,298,1)])},W,front=Z,nu=6,nv=5,wide=[r,r*.7,.001],deep=[r,r*.7,.001],g=g,tag='fang',cap=(0,.002))
for s in 'LR':
    m=SX[s];cone(hz(432,310,m*.052),(0,-1,-.12),.085,.013,{'fu':1.});cone(hz(420,309,m*.085),(0,-1,-.1),.048,.010,{'fu':1.});cone(hz(430,311,m*.052),(0,1,-.05),.058,.010,{'fd':1.})
    # 눈: 검은 눈두덩에 박힌 흰 눈
    e=hz(400,295.5,m*.146);n=nz(V(m*.90,.36,.24));t=nz(V(0,-.32,1)-n*(V(0,-.32,1)@n));b=np.cross(n,t)
    def disc(r0,r1,off,g,px0,tag,rr=3):
        nv,nu_=5,13;P=np.zeros((nv,nu_,3));G=np.zeros((nv,nu_,2))
        for i,a in enumerate(np.linspace(0,1,nv)):
            for j,q in enumerate(np.linspace(0,TAU,nu_)):P[i,j]=e+n*(off+.012*(1-a*a))+t*(r0*a*math.cos(q))+b*(r1*a*math.sin(q));G[i,j]=np.array(px0)+np.array([math.cos(q),math.sin(q)])*a*rr
        M.add(P,H1,art([(S,'all',G,np.ones(G.shape[:2]))],g,0.,.2),np.broadcast_to(n,P.shape),True,1.6,tag)
    disc(.047,.027,.000,.45,(386,296),'lid');disc(.034,.018,.009,2.1,(399.5,297.5),'eye',1.2)
if __name__=='__main__':print(M.tris(),len(M.parts),'길이',L,'닿는 마디',AN,Wm.C0[AN])
