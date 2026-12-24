"""R1796 피냄새 추적자 — 2D 원화(r1395/052) 그대로의 입체. 앞 +Z, 오른쪽 -X. 1 m = 원화 200 화소.
꼬투리와 그물 껍질은 원화를 세 방향에서 투영하고 어두운 구멍은 실제로 파 넣는다. 나팔 안쪽은 원화 꽃을 둘레로 편 그림이다. 투명 판은 쓰지 않는다."""
from lib import *
from swt import SW,WID,S as AS,F as AF,B as AB
from proj import View,orth,fit,texpos,at as at_
rs=np.random.RandomState(1796);R=Rig();M=Model();A_=R.add;SX={'R':-1,'L':1};MR=lambda p,s:np.asarray(p,float)*V(SX[s],1,1)
# ================= 뼈대 =================
A_('root',V(0,0,0),V(0,.1,0));A_('hips',V(0,.74,-.34),V(0,.76,-.10),'root');A_('chest',V(0,.78,-.06),V(0,.72,.16),'hips');A_('pod',V(0,.80,-.42),V(0,.76,-.90),'hips')
for s,k in (('R',-1),('L',1)):A_('sh'+s,V(k*.30,.98,-.20),V(k*.62,.42,-.20),'hips')
NK=[V(0,.715,.18),V(0,.595,.345),V(0,.535,.500),V(0,.600,.655),V(0,.720,.755)]
for i in range(4):A_(f'nk{i}',NK[i],NK[i+1],'chest' if i==0 else f'nk{i-1}')
A_('hub',NK[4],V(0,.755,.88),'nk3')
TR=[(V(0,.760,.700),V(0,.845,.790),nz(V(0,.34,1.)),.165),(V(-.045,.690,.690),V(-.135,.665,.790),nz(V(-.42,-.14,1.)),.158),(V(.045,.690,.690),V(.135,.665,.790),nz(V(.42,-.14,1.)),.158)]
TR=[(a+V(0,.005,.080),b+V(0,.005,.080),d,r) for a,b,d,r in TR]
for i,(a,b,d,r) in enumerate(TR):A_(f'tr{i}',a,b+d*.16,'hub')
A_('bdF',V(0,.605,.84),V(0,.345,.82),'hub');A_('bdB',V(0,.665,.74),V(0,.425,.66),'hub')
LF=(V(.37,.60,.00),V(.605,.405,.28),V(.580,.175,.390),V(.560,.0,.500));LH=(V(.33,.58,-.50),V(.500,.375,-.700),V(.500,.170,-.850),V(.440,.0,-.800))
for n,L in (('f',LF),('h',LH)):
    for s in 'RL':h,k,a,t=[MR(p,s) for p in L];A_(f'th{n}{s}',h,k,'chest' if n=='f' else 'hips');A_(f'si{n}{s}',k,a,f'th{n}{s}');A_(f'ft{n}{s}',a,t,f'si{n}{s}')
# ================= 원화에서 부위 오리기 =================
VW={'S':View(AS,-90,4,True),'F':View(AF,0,18),'B':View(AB,180,18)};VS,VF,VB=VW['S'],VW['F'],VW['B']
VS.lay('pod',[[(55,330),(60,295),(75,270),(100,256),(135,251),(152,258),(160,268),(135,300),(105,324),(86,340),(86,360),(98,385),(98,404),(78,388),(62,362)]]);VB.lay('pod',[[(214,248),(250,242),(288,248),(322,280),(334,300),(330,330),(318,356),(296,382),(252,400),(206,380),(182,350),(170,320),(168,298),(186,268)]])
VS.lay('shell',[[(160,262),(170,253),(198,257),(224,272),(254,294),(276,318),(300,342),(300,372),(276,366),(262,364),(262,400),(268,428),(258,408),(246,380),(238,372),(230,392),(228,428),(222,405),(206,390),(186,394),(172,432),(164,415),(146,404),(137,418),(128,385),(116,366),(98,372),(97,350),(106,328),(130,304)]])
VF.lay('shell',[[(118,342),(124,300),(150,276),(178,246),(222,216),(258,208),(296,214),(340,236),(360,272),(388,300),(396,340),(384,340),(372,300),(346,294),(330,318),(320,340),(300,322),(296,300),(288,280),(262,272),(232,276),(220,296),(214,322),(196,336),(184,314),(168,292),(146,298),(134,344)]],[[(260+47*math.cos(k*.4),309+42*math.sin(k*.4)) for k in range(16)],[(222+46*math.cos(k*.4),357+44*math.sin(k*.4)) for k in range(16)],[(300+45*math.cos(k*.4),357+44*math.sin(k*.4)) for k in range(16)]])
VB.lay('shell',[[(116,330),(120,290),(150,266),(180,232),(222,212),(256,210),(286,214),(320,228),(346,264),(376,284),(392,336),(388,350),(360,318),(340,298),(322,282),(290,242),(250,236),(210,246),(176,282),(152,318),(140,360),(128,344)]])
VS.lay('neck',[[(262,330),(280,322),(300,340),(322,362),(345,366),(362,352),(376,328),(392,316),(400,300),(412,298),(414,330),(396,340),(384,352),(372,372),(350,388),(322,388),(300,372),(276,366)]])
VS.lay('under',[[(104,372),(118,364),(132,380),(138,404),(150,366),(158,358),(172,366),(176,400),(164,412),(200,390),(220,400),(214,410),(140,414),(110,404)]])
DARK=lambda g,k=1.:(lambda c,q,n,H,W:c*g)
def lattice(c,q,n,H,W,k0=.84,k1=.29):  # 힘줄은 밝게, 구멍은 깊게: 100화소로 줄어도 그물이 읽히도록 구멍 크기보다 큰 밝기만 남기고 나머지를 키운다
    c=c.astype(np.float32);l=c@np.array([.3,.59,.11],np.float32);b=cv2.GaussianBlur(l,(0,0),H/26);d=np.clip((l-b)/24,-1.3,1.3);return np.clip(c*(k0+k1*d)[...,None]+4,0,255)
# ================= 꼬투리: 세로 골이 진 둥근 씨주머니 =================
C=V(0,.770,-.570);ax=nz(V(0,-.96,-.30));e2=nz(np.cross(X,ax));RD=V(.415,.390,.395)     # 축, 둘레 두 방향
nv,nu=23,48;th=np.linspace(.02,np.pi-.02,nv);ph=np.linspace(-np.pi,np.pi,nu+1);P=np.zeros((nv,nu+1,3));O=np.zeros_like(P);back=-1 if e2[2]>0 else 1
for i,t in enumerate(th):
    for j,a in enumerate(ph):
        lob=1-.055*(1-np.abs(math.sin(6*a))**.55)*math.sin(t)**.6;d=ax*(-math.cos(t))*RD[1]+(X*math.sin(a)*RD[0]+e2*back*math.cos(a)*RD[2])*math.sin(t)**.92*lob;P[i,j]=C+d;O[i,j]=d
P[:,-1]=P[:,0];M.add(P,lambda p,i,j:ramp(-p[2],[(.40,'hips'),(.60,'pod')]),Paint('leg1'),O,True,1.15,'pod');p=M.parts[-1]
p['paint']=orth(p,{'S':VS,'B':VB},'pod',fit([p],{'S':VS,'B':VB},'pod',1),ao=.55,top=.35,g=1.12,fn=lambda c,q,n,H,W:lattice(c,q,n,H,W,1.0,.24))
# ================= 껍질 속 어두운 몸통 =================
TS=[(V(0,.78,-.66),.20,.22),(V(0,.77,-.48),.36,.30),(V(0,.77,-.26),.43,.29),(V(0,.76,-.04),.40,.245),(V(0,.735,.12),.25,.17),(V(0,.70,.22),.10,.09)]
loft(M,[(c,a,b,X,Y) for c,a,b in TS],lambda t:ramp(t,[(.35,'hips'),(.65,'chest')]),Paint('leg1'),nu=18,nv=15,tag='torso',dens=.7);p=M.parts[-1];p['paint']=orth(p,{'S':VS},'under',fit([p],{'S':VS},'under'),ao=.5,top=.3,g=.62)
# ================= 그물 껍질 =================
nu=61;T=np.unique(np.round(np.r_[np.linspace(0,1,44),[a+d for a,_ in ((.18,0),(.40,0),(.655,0),(.90,0)) for d in (-.034,-.016,0,.016,.034)]],4));T=T[np.r_[True,np.diff(T)>.006]];nv=len(T);A=np.linspace(-1,1,nu)
f1=lambda t,*k:np.interp(t,np.linspace(0,1,len(k)),k)
def sm(t,*k):return float(cat(np.array(k)[:,None],np.array([t*(len(k)-1)]))[0,0])
TIP=[(-.02,.40),(.18,.335),(.40,.300),(.655,.315),(.90,.335)];PK=[.61,.655,.53,.69]          # 늘어진 끝(자리, 높이)과 그 사이 아치 꼭대기
def edge(t):
    for (a,ya),(b,yb),pk in zip(TIP,TIP[1:],PK):
        if t<=b or b==.90:
            u=np.clip((t-a)/(b-a),0,1);y0=ya+(yb-ya)*u;return y0+(pk-y0)*(1-abs(2*u-1)**1.9)**.62-.060*math.exp(-(min(t-a,b-t)/.032)**2)*(a>0 or t-a>b-t)
P=np.zeros((nv,nu,3));O=np.zeros_like(P)
for i,t in enumerate(T):
    zt,zb=sm(t,-.46,-.26,-.08,.06,.20),sm(t,-.70,-.50,-.22,.04,.20);yt=sm(t,1.165,1.175,1.09,.965,.850);w=sm(t,.480,.570,.600,.500,.160);yb=edge(t) if t<.90 else edge(.90)+(1-(1-(t-.90)/.10)**2)*(.575-edge(.90));yb=yb if t<.90 else yb
    for j,a in enumerate(A):
        s=abs(a);ang=s*np.pi/2*1.10;h=min(1,s/.78);x=w*math.sin(min(np.pi/2,s*np.pi/2/.80))**.92;y=yt-(yt-.70)*(1-math.cos(min(np.pi/2,s*np.pi/2/.80)))
        if s>.80:k=(s-.80)/.20;y=.70+(yb-.70)*k;x=w*(1+.045*k)
        elif t>.86:pass
        z=zt+(zb-zt)*min(1,s/.80)**1.3;P[i,j]=V(math.copysign(x,a),y,z);O[i,j]=nz(V(math.copysign(math.sin(min(1.45,s*1.75)),a),math.cos(min(1.45,s*1.75))+.12,.25*(t-.35)))
from scipy.ndimage import gaussian_filter
wsh=lambda p,i,j:mix((1-.55*float(smooth(np.clip((abs(A[j])-.55)/.45,0,1))),ramp(T[i],[(.40,'hips'),(.66,'chest')])),(.55*float(smooth(np.clip((abs(A[j])-.55)/.45,0,1))),{'shR' if A[j]<0 else 'shL':1.}))
q=dict(P=P,N=O);VSH={'S':VS,'F':VF,'B':VB};TT=fit([dict(P=P)],VSH,'shell',1);s_=c_=0;BI={'S':1.,'F':1.,'B':.75}
for v,(a,b,d,e) in TT.items():
    x,y,w=VSH[v].flat(P,O);k=(np.clip(w,0,1)[...,None]**3+2e-3)*BI[v];c_=c_+k*at_(cv2.GaussianBlur(VSH[v].L['shell'][0],(0,0),7),x*a+b,y*d+e);s_=s_+k
lum=(c_/s_)@np.array([.3,.59,.11]);lum=(lum-gaussian_filter(lum,5))/22;P=P+O*np.clip(lum,-1.6,1.)[...,None]*.030
M.add(P,wsh,Paint('leg1'),O,False,1.75,'shell',nb=.30);p=M.parts[-1];p['paint']=orth(p,VSH,'shell',TT,ao=.55,top=.22,g=1.08,bias=BI,pw=5.,fn=lattice)
# 등 뒤 테두리: 껍질 뒤쪽 가장자리를 둥근 힘줄로 감는다
rim=[P[0,j]+V(0,.004,-.006) for j in range(0,nu,3)];tube(M,rim,[.008]+[.017]*(len(rim)-2)+[.008],lambda t:wsh(None,0,min(nu-1,int(t*(nu-1)))),Paint('neck',len_=.5,wid=.12,around=1,grain=.05,ao=.4,gain=1.12),nu=6,nv=41,up=Z,tag='rim',bump=lambda b,v:1+.25*np.sin(v*70)*np.sin(b))
# 앞 테두리: 목이 솟는 자리를 힘줄이 두른다
rim=[P[-1,j]+V(0,0,.004) for j in range(0,nu,3)];tube(M,rim,[.008]+[.015]*(len(rim)-2)+[.008],lambda t:wsh(None,nv-1,min(nu-1,int(t*(nu-1)))),Paint('neck',len_=.5,wid=.12,around=1,grain=.05,ao=.4,gain=1.12),nu=6,nv=31,up=Z,tag='rim')
# ================= 목 =================
NP=[V(0,.800,-.06),V(0,.770,.08)]+NK+[V(0,.770,.815)]
NW=lambda t:ramp(t,[(.16,'chest'),(.32,'nk0'),(.47,'nk1'),(.62,'nk2'),(.78,'nk3'),(.95,'hub')])
tube(M,NP,[.200,.165,.118,.086,.070,.064,.070,.086,.050],NW,Paint('leg1'),nu=14,nv=34,up=X,tag='neck',dens=1.5,bump=lambda b,v:1+.05*np.sin(b*5+v*9)+.03*np.sin(b*9-v*14));p=M.parts[-1]
p['paint']=Paint('neck',len_=.80,wid=.2,around=1,grain=.05,ao=.38,top=.40,gain=1.12,tint=(1.03,1.0,.97))
# ================= 나팔 코 셋 =================
def horn(i,a,b,d,r0,flut=15):
    n=60;W0={f'tr{i}':1.};u=nz(np.cross(Y,d));v=np.cross(d,u);th=np.linspace(0,2*np.pi,n+1)
    def ring(c,r,k,dz=0.):  # k = 주름 세기
        w=1+k*.055*np.cos(flut*th);o=np.outer(np.cos(th),u)+np.outer(np.sin(th),v);return c+o*(r*w)[:,None]+d*(k*.012*np.cos(flut*th+1.3)+dz)[:,None],o
    # 바깥: 줄기에서 벌어지는 종
    st=[(a-(b-a)*.25,.050,0),(a+(b-a)*.45,.054,0),(b,.060,0),(b+d*.050,.074,.1),(b+d*.095,.100,.3),(b+d*.130,.130,.6),(b+d*.152,r0*.955,.9),(b+d*.160,r0,1.)]
    P=[];O=[];
    for c,r,k in st:q,o=ring(c,r,k);P.append(q);O.append(o-d*.6)
    M.add(np.array(P),lambda p,ii,j:{'hub':1.} if ii==0 else mix((.5,{'hub':1.}),(.5,W0)) if ii==1 else W0,Paint('neck',len_=.34,wid=.13,around=4,grain=.05,ao=.4,top=.45,gain=1.16),np.array(O),True,1.5,'horn')
    # 안쪽: 주름진 꽃잎에서 어두운 목구멍으로
    si=[(b+d*.160,r0,1.),(b+d*.158,r0*.90,.8),(b+d*.140,r0*.72,.6),(b+d*.112,r0*.52,.4),(b+d*.076,r0*.34,.2),(b+d*.030,r0*.20,0),(b-d*.02,r0*.05,0)]
    P=[];O=[]
    for c,r,k in si:q,o=ring(c,r,k);P.append(q);O.append(d*1.-o*.6)
    im=SW['tr1'].astype(np.float32)
    def f(o_,H,W,hm,wm,rr):
        rad=np.interp((np.arange(H)+.5)/H*(len(si)-1),np.arange(len(si)),[1,.93,.78,.58,.38,.18,.0]);x=(np.arange(W)+.5)/W*im.shape[1];q=cv2.remap(im,np.tile(x[None],(H,1)).astype(np.float32),np.tile((np.clip(rad,.0,1)*(im.shape[0]-3))[:,None],(1,W)).astype(np.float32),cv2.INTER_LINEAR)
        fl=np.cos(flut*np.arange(W)/W*2*np.pi)[None]*np.clip(rad-.25,0,1)[:,None];dk=np.interp(rad,[0,.22,.45,.75,1],[.30,.42,.80,1.10,1.34])[:,None];return q*(dk*(1+.20*fl))[...,None]
    M.add(np.array(P),W0,Paint('neck',fn=f,grain=0,ao=.35,top=.25),np.array(O),True,1.9,'horn')
for i,(a,b,d,r) in enumerate(TR):horn(i,a,b,d,r)
# 나팔 밑 수염: 끝이 뾰족한 다발
q=np.random.RandomState(5)
for j in range(15):
    a=(j+.5)/15*2*np.pi;x,z=.075*math.sin(a),.805+.062*math.cos(a);L=.18+.10*q.rand()+.04*max(0,math.cos(a));bn='bdF' if z>.80 else 'bdB';o=V(math.sin(a),0,math.cos(a)*.7);b=V(x*.7,.660,z)
    tube(M,[b,b+o*L*.10+V(0,-L*.34,0),b+o*L*.26+V(0,-L*.72,0),b+o*L*.50+V(0,-L,0)],[.015,.0125,.0075,.0008],lambda t,bn=bn:mix((1-float(smooth(t*2)),{'hub':1.}),(float(smooth(t*2)),{bn:1.})) if t<.5 else {bn:1.},Paint('neck',len_=.5,wid=.10,around=1,grain=.1,ao=.35,gain=1.08,tint=(1,.98,.88)),nu=5,nv=9,up=Z,tag='beard',dens=.9)
# ================= 다리: 나무껍질 마디 =================
def seg(name,ctrl,W,up,nv,nu,tag,rk=1.,flat=.95,dens=1.5,gain=1.,mir=False):
    """원화의 좌우 윤곽을 그대로 폭으로 쓰는 관. up = 보이는 바깥쪽(원화 그림의 한가운데)"""
    el,er,_=WID[name];el,er=(er,el) if mir else (el,er);t=np.linspace(0,1,nv);C=np.asarray(ctrl,float);kn=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))];path=cat(C,np.interp(t,kn/kn[-1],np.arange(len(C))));l=np.interp(t,np.linspace(0,1,len(el)),el)*rk;r=np.interp(t,np.linspace(0,1,len(er)),er)*rk;l[-1]=r[-1]=.004
    Tn=nz(np.gradient(path,axis=0));th=np.linspace(0,2*np.pi,nu+1);P=np.zeros((nv,nu+1,3));O=np.zeros_like(P)
    for i in range(nv):
        a=nz(np.cross(Tn[i],up));b=np.cross(a,Tn[i]);c,s_=np.cos(th),np.sin(th);w=np.where(c>0,r[i],l[i]);h=(l[i]+r[i])/2*flat;o=np.outer(c*w,a)+np.outer(s_*h,b);P[i]=path[i]+o;O[i]=o+1e-6*b
    P[:,-1]=P[:,0];Wl=[[W(x)]*(nu+1) for x in t];c0=SW[name].astype(np.float32);c0=c0[:,::-1] if mir else c0
    def f(o,H,W_,hm,wm,rr):
        u=(np.arange(W_)+.5)/W_;u=np.where(u<.5,1-2*u,2*u-1);v=(np.arange(H)+.5)/H;im=c0 if c0.shape[0]<=H*1.3 else cv2.GaussianBlur(c0,(0,0),c0.shape[0]/H*.4);q=cv2.remap(im,np.tile((u*(c0.shape[1]-1))[None],(H,1)).astype(np.float32),np.tile((v*(c0.shape[0]-1))[:,None],(1,W_)).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
        back=((np.arange(W_)+.5)/W_>.5);return q*np.where(back,.70,1.)[None,:,None]*gain
    M.add(P,Wl,Paint('leg1',fn=f,grain=0,ao=.45,top=.55),O,True,dens,tag)
for n,L,sw in (('f',LF,'lf'),('h',LH,'lh')):
    for s in 'RL':
        h,k,a,t=[MR(p,s) for p in L];o=nz(V((k-h)[0],0,(k-h)[2]));fw=nz(V(-SX[s]*.25,0,1));heel=V(a[0],.052,a[2]+(-.01 if n=='h' else .02));J=lambda b,s=s,n=n:f'{b}{n}{s}'
        seg(sw,[h-(k-h)*.18,h*.5+k*.5+V(0,.030,0),k+V(0,.006,0)+o*.012,k*.45+a*.55+o*.020,a,heel,heel*.35+t*.65+V(0,.012,0),t],lambda v,J=J,n=n:ramp(v,[(.06,'chest' if n=='f' else 'hips'),(.18,J('th')),(.34,J('th')),(.48,J('si')),(.66,J('si')),(.78,J('ft'))]),nz(o+Y*.35+fw*.4),34,10,'leg',.94,.95,1.5,1.18,s=='L')
        # 옆 발톱 하나 더: 갈고리 발이 100화소에서 읽히게
        b=heel+V(SX[s]*.012,.0,.0);tube(M,[b,b+V(SX[s]*.050,-.006,.045),b+V(SX[s]*.066,-.030,.092),b+V(SX[s]*.060,-.050,.125)],[.036,.030,.017,.001],lambda t,J=J:{J('ft'):1.},Paint('lf',len_=.4,wid=.12,around=1,grain=.05,ao=.35,gain=1.15),nu=6,nv=8,up=Y,tag='claw')
if __name__=='__main__':print(M.tris(),len(M.parts))
