"""소환진 검은기둥 — 원화 조각 인형(카드). 다리 없는 붙박이 기둥: 등뼈 여섯 마디(sp0~5)가 비틀리고 휘며, 해골과 팔이 마디에 매달려 저마다 몸부림친다.
묶음: 0 늘 보임(더미·팔·해골), 1 매끈한 기둥, 2 갈라진 기둥(맞을 때·쓰러질 때), 3~6 달아오른 금(밑→위), 7 식은 금(뒤), 8~11 갈라진 기둥의 식은 금(밑→위), 12 옆 긴 팔, 13 앞 긴 팔, 14 뒤 긴 팔"""
from paths28 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9,*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')]]
from card import *
import pcs as PCS,pickle,os,io,time,json
t0=time.time();D=PCS.allp();print('조각',len(D),round(time.time()-t0,1),'초')
PX,CX,GY=400.,412.,921.;PY=PX*math.cos(EL);T18=math.tan(EL);UPW=PCS.UPW;WX=236.;WY=WX*math.cos(EL)
VW=dict(S=View(PX,CX,GY));at=Atlas(2048,2048,3);C=Card(VW,at);R=C.R;c2=lambda q:np.array([(q[0]-CX)/PX,(GY-q[1])/PY])
# ================= 뼈대 =================
def bone(n,a,b,par,z,m=False):
    """a,b: 원화 칸(또는 m). 앞으로 나온 만큼(z) 화면에서 내려가므로 미리 올려 둔 자리로 적는다"""
    A=np.array(a,float) if m else c2(a);B=np.array(b,float) if m else c2(b);L=np.array([0,z*T18]);R.add(n,np.r_[A+L,z],np.r_[B+L,z],par);C.pt['S'][n]=(A+L,B+L);return n
_h=cv2.GaussianBlur(D['tr']['h'].astype(np.float32),(0,0),5.);_x0,_y0=D['tr']['x0'],D['tr']['y0']
def zD(X,up=.03,lo=-.09):
    """원화 칸 자리의 기둥 겉면 깊이 + up. 기둥 밖은 lo"""
    X=np.asarray(X,float).reshape(-1,2);return np.maximum(lo,-.2+cv2.remap(_h,(X[:,0]-_x0).astype(np.float32)[None],(X[:,1]-_y0).astype(np.float32)[None],cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=0)[0]+up)
zD1=lambda x,y,up=.03,lo=-.09:float(zD([(x,y)],up,lo)[0])
R.add('root',np.zeros(3),np.array([0,.2,0.]));C.pt['S']['root']=(np.zeros(2),np.array([0,.2]))
SPY=[884,692,574,455,358,262];SPX=[410,410,410,410,416,426];ZS=-.15
for i in range(6):bone(f'sp{i}',(SPX[i],SPY[i]),(SPX[i+1],SPY[i+1]) if i<5 else (470,80),f'sp{i-1}' if i else 'root',ZS)
BN=[# 이름, 관절, 끝, 부모, 깊이
 ('ulT',(300,512),(290,462),'sp2',zD1(300,490)),('ulH',(289,455),(284,410),'ulT',-.02),('ulA',(273,468),(203,446),'ulT',-.045),('ulF',(203,446),(219,389),'ulA',-.02),('ulP',(219,389),(222,364),'ulF',-.005),('ulK',(222,364),(226,338),'ulP',-.005),
 ('ulB',(331,469),(379,507),'ulT',zD1(331,469,.055)),('ulC',(379,507),(371,556),'ulB',zD1(379,507,.065)),('ulD',(371,556),(378,592),'ulC',zD1(371,556,.075)),
 ('mlT',(302,655),(298,600),'sp1',zD1(300,630)),('mlH',(273,600),(246,575),'mlT',-.02),('mlA',(259,622),(277,675),'mlT',-.03),('mlF',(277,675),(340,668),'mlA',zD1(277,675,.06)),
 ('urA',(543,380),(597,340),'sp3',-.24),('urF',(597,340),(574,287),'urA',-.23),('urP',(574,287),(571,262),'urF',-.22),('urK',(571,262),(566,240),'urP',-.22),
 ('rT',(552,505),(566,450),'sp2',-.07),('rH',(577,440),(590,410),'rT',-.05),('rA',(594,463),(581,519),'rT',-.055),('rF',(581,519),(612,553),'rA',-.035),('rP',(612,553),(619,574),'rF',-.02),('rK',(619,574),(620,594),'rP',-.02),
 ('rB',(546,452),(487,488),'rT',zD1(546,452,.055)),('rC',(487,488),(529,530),'rB',zD1(487,488,.065)),('rD',(529,530),(532,574),'rC',zD1(529,530,.075)),
 ('blA',(184,862),(160,807),'root',.09),('blP',(160,807),(153,782),'blA',.10),('blK',(153,782),(150,758),'blP',.10),('brA',(644,856),(667,787),'root',.09),('brP',(667,787),(680,760),'brA',.10),('brK',(680,760),(686,735),'brP',.10),
 ('clA',(206,868),(136,845),'root',.15),('clF',(136,845),(84,893),'clA',.16),('clP',(84,893),(30,926),'clF',.17),('crA',(650,872),(709,852),'root',.15),('crF',(709,852),(766,891),'crA',.16),('crP',(766,891),(806,926),'crF',.17),
 ('flA',(272,891),(320,916),'root',.34),('flF',(320,916),(239,931),'flA',.36),('flP',(239,931),(212,950),'flF',.40),('flK',(212,950),(196,976),'flP',.40),('frA',(513,894),(460,936),'root',.34),('frF',(460,936),(547,943),'frA',.36),('frP',(547,943),(576,953),'frF',.40),('frK',(576,953),(596,978),'frP',.40),
 ('hlF',(288,872),(325,826),'root',.17),('hlP',(325,826),(340,790),'hlF',.18),('hrP',(530,790),(515,750),'sp0',.16),('skl',(233,905),(231,865),'root',.24),('skr',(573,930),(573,882),'root',.30)]
for q in BN:bone(*q)
def crackx(y):q=D['tr'];im=q['im'].astype(np.float32);r=int(y-q['y0']);b=im[r-4:r+5];w=(np.clip((b[...,0]-b[...,2])/255-.30,0,1)*(b[...,0]>150)*(b[...,3]>200)).sum(0);return float((w*np.arange(len(w))).sum()/max(w.sum(),1e-6)+q['x0'])
EM=[('e0','sp0',790,.16),('e1','sp1',668,.17),('e2','sp2',540,.17),('e3','sp3',420,.16),('e4','sp4',300,.13)]
for n,p_,y_,z_ in EM:x_=crackx(y_);bone(n,(x_,y_),(x_,y_-40),p_,z_)
bone('e5',(466,128),(466,88),'sp5',-.24);bone('ash',(425,921),(425,881),'root',.50)
# ---- 밑동의 긴 팔: ws1 의 앞팔(A) 먼팔(B). 짜는 자리는 그려진 자세 그대로, 뿌리 자리만 옮긴다
LA=dict(U=((404,549),(503,541)),F=((503,541),(613,602)),H=((613,602),(648,633)),K1=((660,631),(690,673)),K2=((647,634),(662,680)),T=((625,637),(615,676)))
LB=dict(U=((467,548),(566,540)),F=((566,540),(674,592)),H=((674,592),(715,596)),K=((715,596),(757,632)),T=((681,607),(702,641)))
PARL=dict(U='root',F='U',H='F',K1='H',K2='H',K='H',T='H')
ARMS=dict(a=(LA,'A',12,.40,-.03,1.14,1,(.06,.15,.15,.15),1.),b=(LB,'B',12,.10,.10,1.04,1,(-.27,-.27,-.27,-.27),.80),
          f=(LA,'A',13,-.60,.12,1.06,1,(.02,.36,.80,.95),1.),g=(LB,'B',13,.60,.12,1.06,-1,(.02,.36,.80,.95),1.),
          h=(LA,'A',14,-.46,.10,1.06,1,(-.30,-.30,-.30,-.30),.86),k=(LB,'B',14,.46,.10,1.06,-1,(-.30,-.30,-.30,-.30),.86))   # 그림, 종류, 묶음, 뿌리 x, y, 배율, 좌우, 깊이(뿌리·팔꿈치·손목·손끝), 밝기
def mapL(q):
    L,_,_,X0,Y0,s,m,Z,_t=ARMS[q];r=L['U'][0];return lambda P:np.stack([X0+m*s*(np.asarray(P,float)[...,0]-r[0])/WX,Y0+s*(r[1]-np.asarray(P,float)[...,1])/WY],-1)
def zL(q):
    """팔을 따라 뿌리에서 손끝으로 갈수록 앞으로 나온다(앞을 볼 때)"""
    L,_,_,_,_,_,_,Z,_t=ARMS[q];J=np.array([L['U'][0],L['F'][0],L['H'][0],L['T'][1]],float)
    def f(P):
        P=np.asarray(P,float).reshape(-1,2);best=None
        for i in range(3):
            d=J[i+1]-J[i];t=np.clip(((P-J[i])@d)/(d@d),0,1);e=np.linalg.norm(P-J[i]-t[:,None]*d,axis=1);z=Z[i]+(Z[i+1]-Z[i])*t
            if best is None:best=[e,z]
            else:k=e<best[0];best[0]=np.where(k,e,best[0]);best[1]=np.where(k,z,best[1])
        return best[1]
    return f
for q,a in ARMS.items():
    M_=mapL(q);Zf=zL(q)
    for p,(u,v) in a[0].items():
        z=float(Zf([u])[0]);bone(q+p,M_(u),M_(v),'root' if p=='U' else q+PARL[p],z,m=True)
# ================= 기둥: 매끈한 것·갈라진 것·식은 금·달아오른 금 =================
p=D['tr'];TI=np.clip(p['im'],0,255).astype(np.float32);TH,TW_=TI.shape[:2];X0,Y0=p['x0'],p['y0'];HH=p['h'];yy,xx=np.mgrid[0:TH,0:TW_].astype(np.float32);XX,YY=xx+X0,yy+Y0
AL=TI[...,3];RIM=.16+.84*smooth(cv2.distanceTransform((AL>110).astype(np.uint8),cv2.DIST_L2,5)/4.2)[...,None].astype(np.float32);TI[...,:3]*=RIM;rgb=TI[...,:3];RB=(rgb[...,0]-rgb[...,2])/255.;rr=rgb[...,0]/255.
lava=np.clip((RB-.20)/.16,0,1)*np.clip((rr-.34)/.16,0,1);lava=cv2.GaussianBlur(lava.astype(np.float32),(0,0),.8);halo=np.clip((cv2.GaussianBlur(lava,(0,0),13)*2.6),0,1);warm=np.clip((RB-.05)/.12,0,1)*(1-lava)
lum=rgb@np.array([.30,.59,.11],np.float32)
def cooled():
    """원화 뒤쪽 그림의 식은 금: 검붉은 마른 돌. 둘레 바위에 비친 붉은빛도 거둔다"""
    k=np.clip(lum/150.,0,1);c=np.stack([22+36*k,16+20*k,15.5+17*k],-1);o=rgb*(1-lava[...,None])+c*lava[...,None];g=lum[...,None]*np.array([.98,.99,1.02]);w=np.clip(warm*1.0,0,1)[...,None];return o*(1-w)+(g*.96)*w
def heated():
    """달아오른 금: 원화의 금을 흰 빛에 가깝게, 둘레 바위 모서리에 붉은빛을 더한다"""
    k=np.clip((lum-70)/110.,0,1)[...,None];core=np.array([255,122,34.])*(1-k)+np.array([255,222,140.])*k;o=rgb+(halo*(.30+.70*np.clip(lum/90.,0,1)))[...,None]*np.array([92,34,8.]);return np.clip(o*(1-lava[...,None])+core*lava[...,None],0,255)
COOL,HEAT=cooled(),heated()
import backtex as BT
_,BACK,_k=BT.back(p,lava,COOL);BACK=BACK*RIM      # 뒷면: 뒤 원화(wu0)를 앞 자리에 맞춘 그림 + 금 속에 옅게 남은 불씨
_w=np.clip(cv2.GaussianBlur(cv2.dilate((lava>.10).astype(np.float32),np.ones((7,7))),(0,0),2.2),0,1)[...,None];SEAM=COOL*(1-_w)+BACK*_w      # 갈라진 기둥의 식은 금: 금 자리만 뒷면 그림에서
CUT=[[(180,684),(262,676),(285,690),(300,704),(330,696),(352,712),(376,702),(398,716),(425,700),(450,708),(478,690),(505,700),(530,682),(560,690),(580,680),(592,642),(660,640)],
     [(180,470),(285,452),(305,462),(330,446),(352,462),(378,452),(402,470),(430,458),(455,470),(480,452),(505,462),(528,446),(660,455)],
     [(180,150),(316,150),(325,206),(332,238),(344,246),(366,240),(392,262),(418,258),(446,284),(470,280),(488,276),(500,254),(512,236),(522,216),(660,210)]]
def cuty(k):q=np.array(CUT[k],float);return np.interp(XX[0],q[:,0],q[:,1])[None]-YY      # + 면 금의 위쪽
SEGB=['sp0','sp1','sp3','sp5'];up=[cuty(k) for k in range(3)];SEG=[up[0]<=0,(up[0]>0)&(up[1]<=0),(up[1]>0)&(up[2]<=0),up[2]>0]
def smoothw(P,X):
    """높이만 보고 무게를 정한다: 금과 무늬가 마디에서 어긋나지 않는다. 밑은 땅에 박혀 있다"""
    y=X[:,1];J=[(884,70)]+[(SPY[i],62) for i in range(1,6)];t=[smooth((j+w-y)/(2*w)) for j,w in J];t[0]=smooth((905-y)/150);o=[]
    for i in range(len(y)):
        w={'root':1-t[0][i]}
        for k in range(6):w[f'sp{k}']=t[k][i]-(t[k+1][i] if k<5 else 0)
        o.append({b:float(v) for b,v in w.items() if v>.004})
    return o
GS=15.
def layer(n,im,alpha,slot,dz,W,z0=-.20,gs=GS,tint=1.):
    """기둥 그림의 한 겹. 모든 겹이 같은 바둑판·같은 볼록함을 써서 겹쳐도 어긋나지 않는다. dz: 숫자 또는 그림 크기의 깊이 차"""
    ys,xs=np.where(alpha>30);y0,y1,x0,x1=max(ys.min()-2,0),min(ys.max()+3,TH),max(xs.min()-2,0),min(xs.max()+3,TW_);at.put(n,im[y0:y1,x0:x1],alpha[y0:y1,x0:x1]/255.);nx=int(math.ceil(TW_/gs));ny=int(math.ceil(TH/gs));ID=-np.ones((ny+1,nx+1),int);Q=[];F=[]
    keep=np.zeros((ny,nx),bool)
    for r in range(ny):
        for c in range(nx):b=alpha[int(r*gs):int((r+1)*gs)+1,int(c*gs):int((c+1)*gs)+1];keep[r,c]=b.size and (b>60).any()
    for r in range(ny+1):
        for c in range(nx+1):
            if keep[max(r-1,0):r+1,max(c-1,0):c+1].any():ID[r,c]=len(Q);Q.append((c*gs,r*gs))
    for r in range(ny):
        for c in range(nx):
            if keep[r,c]:a,b,d,e=ID[r,c],ID[r,c+1],ID[r+1,c],ID[r+1,c+1];F+=[(a,d,b),(b,d,e)] if (r+c)%2 else [(a,d,e),(a,e,b)]
    Q=np.array(Q,float);sx=np.clip(Q[:,0],0,TW_-1).astype(np.float32)[None];sy=np.clip(Q[:,1],0,TH-1).astype(np.float32)[None];h=cv2.remap(HH.astype(np.float32),sx,sy,cv2.INTER_LINEAR)[0];z=z0+h+(cv2.remap(dz.astype(np.float32),sx,sy,cv2.INTER_LINEAR)[0] if np.ndim(dz) else dz);X=Q+[X0,Y0];P=np.stack([(X[:,0]-CX)/PX,(GY-X[:,1])/PY],-1);F=np.array(F);N=normals(np.c_[P,z],F)
    if N[:,2].sum()<0:F=F[:,[0,2,1]];N=-N
    LAY.append((np.c_[P[:,0],P[:,1]+z*T18,z],F,n,np.clip((Q[:,0]-x0)/(x1-x0),0,1),np.clip((Q[:,1]-y0)/(y1-y0),0,1),W(P,X) if callable(W) else W,N,(tint,)*3,slot))
LAY=[]
layer('tr',rgb,AL,1,0.,smoothw)
band=np.clip(np.maximum(cv2.dilate(np.maximum(lava,np.clip(warm*1.2,0,1)*(halo>.04)).astype(np.float32),np.ones((5,5))),0)*1.6,0,1)
ca=np.where((np.maximum(lava,warm*(halo>.02))>.06)|(cv2.GaussianBlur(np.maximum(lava,warm),(0,0),2.)>.05),255.,0.)*(AL>120);ha=np.where((halo>.05)|(lava>.05),255.,0.)*(AL>120)
layer('cool',BACK,AL,7,.004,smoothw)
for i in range(4):layer(f'hot{i}',HEAT,ha*SEG[i],3+i,.006,smoothw)
# 갈라진 기둥: 마디마다 통째로 움직인다. 금 너머로 조금 더 이어진 어두운 속돌이 어긋난 틈을 막는다
def jag(k,s,seed):
    r=np.random.RandomState(seed);x=-30.;N=[]      # 부러진 바위: 넓적한 턱과 가파른 옆면이 섞인다
    while x<TW_+60:w=r.choice([15.,23.,34.,47.]);h=r.uniform(-1,.9)*(1 if r.rand()<.7 else .3);N+=[(x+2,h),(x+w*r.uniform(.55,.9),h+r.uniform(-.45,.35))];x+=w
    N=np.array(N);return s*(1+.50*np.interp(xx[0],N[:,0],N[:,1]))[None]
for i in range(4):
    m=SEG[i].copy();im=rgb.copy();dz=np.zeros((TH,TW_),np.float32);a=AL*m
    if i<3:   # 위로 이어진 속돌: 윗돌이 비켜나면 드러나는 부러진 단면
        u=up[i];lim=jag(i,52,i+3)*(1-smooth((XX[0]-492)/26.) if i==2 else 1.)[None] if i==2 else jag(i,52,i+3);e=(u>0)&(u<lim)&(AL>200)&(cv2.erode((AL>200).astype(np.uint8),np.ones((9,9)))>0);d=np.clip(u/52.,0,1);k=(.50-.30*d)[...,None];im=np.where(e[...,None],lum[...,None]*np.array([1.0,.93,.90])*k,im);a=np.where(e,255.,a);dz=np.where(u>0,-.05*np.clip(u/12.,0,1)-.05*np.clip(u/50.,0,1),dz)
        l=(np.abs(u)<2.2)&(AL>60);im=np.where(l[...,None],im*.25,im)
    if i>0:   # 윗돌 밑면의 그늘
        u=-up[i-1];l=(u<0)&(u>-9)&m;im=np.where(l[...,None],im*np.clip((-u)/9.,.2,1)[...,None],im)
    layer(f'br{i}',im,a,2,dz,{SEGB[i]:1.},z0=-.20+.012*i)
    layer(f'bc{i}',SEAM,ca*SEG[i],8+i,.004,{SEGB[i]:1.},z0=-.20+.012*i)
# ================= 그림 =================
q=D['pile'];im=q['im'].astype(np.float32);c_=im[...,:3];b_=(c_[...,0]-c_[...,2])/255.;w_=np.clip((b_-.035)/.09,0,1)*(im[...,3]>60);g_=(c_@np.array([.30,.59,.11],np.float32));g_=np.where(b_>.27,g_*.62,g_*.94);m_=cv2.dilate((cv2.GaussianBlur(w_.astype(np.float32),(0,0),2.)>.22).astype(np.uint8),np.ones((5,5)));xx_=np.arange(im.shape[1])+q['x0'];m_=m_*((xx_>250)&(xx_<600))[None]*(im[...,3]>90);o_=c_*(1-w_[...,None])+(g_[...,None]*np.array([.99,.985,1.0]))*w_[...,None]
D['pcool']={**q,'im':np.dstack([o_,m_*255.]).astype(np.float32)};PCS.TAB['pcool']=('S',)      # 금이 식은 뒤(뒤쪽 보기) 더미에 비치던 붉은빛을 거둔 겹
aS={n:(.80 if TABv=='W' else 1.) for n,(TABv,*_) in PCS.TAB.items()}
C.D={n:q for n,q in D.items() if n!='tr'}
THIN=set('ulA mlH mlA urA rT flP frP clP crP blP brP ulP urP rP ulD rD hlP hrP aU aF aH aT aK1 aK2 bU bF bH bT bK'.split())
def thin(im):
    """실처럼 가는 목 너머에 남은 점(손톱 끝·이음 언저리의 먹선 토막)을 지운다: 구부리면 떨어져 보인다"""
    m=(im[...,3]>60).astype(np.uint8);o=cv2.morphologyEx(m,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(3,3)));_,L,st,_c=cv2.connectedComponentsWithStats(o,connectivity=4)
    if len(st)<2:return im
    k=cv2.dilate((L==1+np.argmax(st[1:,4])).astype(np.uint8),np.ones((5,5),np.uint8));im=im.copy();im[...,3]=im[...,3]*(k>0);return im
def tone(n,im):
    if n in THIN:im=thin(im)
    if n=='pile':   # 땅에 그은 먹선의 두 끝은 스며들며 끝난다
        q=D['pile'];X=np.arange(im.shape[1])+q['x0'];im=im.copy();im[...,3]*=smooth((X-22)/62.)[None]*smooth((826-X)/62.)[None]
    return im
for n,q in C.D.items():
    im=np.clip(tone(n,q['im']),0,255).astype(np.uint8);k=aS[n]
    if k!=1:a=im.astype(np.float32);a[...,:3]*=a[...,3:]/255;w,h=max(4,round(im.shape[1]*k)),max(4,round(im.shape[0]*k));a=cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA);a[...,:3]/=np.maximum(a[...,3:]/255,1e-3);im=np.clip(a,0,255).astype(np.uint8)
    at.put(n,im[...,:3],im[...,3]/255.)
import fx as FXA
CHIP=FXA.chips()
for n,(c_,m_,h_) in CHIP.items():at.put(n,c_.astype(np.uint8),m_)
FP=FXA.pieces()
for n,q in FP.items():im=np.clip(q['im'],0,255);at.put('F_'+n,im[...,:3].astype(np.uint8),im[...,3]/255.)
at.pack();H_=int(math.ceil((at.used+4)/64)*64);at.im=at.im[:H_];at.H=H_;print('atlas',at.W,at.H)
for P,F,n,u,v,w,N,ti,sl in LAY:C.M.add(P,F,at.uv(n,u,v),w,N,ti,0.,n,slot=sl)
# ================= 조각 달기 =================
def plate(n,slot,z,W,M=None,gs=12.,zs=None,fz=.03,kh=1.,tint=1.,name=None,off=(0,0)):
    """W: 뼈 이름 / {뼈:몫} / 함수(칸 자리)→몫들. M: 원화 칸 → 카드 평면. zs: 칸 자리마다의 깊이(더하기)"""
    q=C.D[n];wv=PCS.TAB[n][0]=='W';Q,h,F,uv=grid(q,gs);X=(Q+np.array([q['x0'],q['y0']]))/(UPW if wv else 1.)+np.array(off,float);P=M(X) if M else np.stack([(X[:,0]-CX)/PX,(GY-X[:,1])/PY],-1);z_=z+h*kh+(0 if zs is None else zs(X));w_=q['im'].shape[1]
    if fz:u=cv2.GaussianBlur(q['u'],(0,0),2.5);z_=z_-fz*cv2.remap(u,np.clip(Q[:,0],0,w_-1).astype(np.float32)[None],np.clip(Q[:,1],0,q['im'].shape[0]-1).astype(np.float32)[None],cv2.INTER_LINEAR)[0]
    N=normals(np.c_[P,z_],F)
    if N[:,2].sum()<0:F=F[:,[0,2,1]];N=-N
    w=[{W:1.}]*len(P) if isinstance(W,str) else [W]*len(P) if isinstance(W,dict) else W(X);C.M.add(np.c_[P[:,0],P[:,1]+z_*T18,z_],F,at.uv(n,uv[:,0],uv[:,1]),w,N,(tint,)*3,0.,name or n,slot=slot)
def split2(a,b,p,q,w=7.):
    """p→q 방향으로 넘어가며 뼈 a 에서 b 로 무게가 옮는다(손바닥 → 손가락)"""
    p,q=np.array(p,float),np.array(q,float);d=(q-p)/np.linalg.norm(q-p)
    def f(X):t=smooth(((X-p)@d+w)/(2*w));return [{a:float(1-k),b:float(k)} if .01<k<.99 else {b if k>.5 else a:1.} for k in t]
    return f
gnd=lambda z0:(lambda X:np.maximum(0,-(GY-X[:,1])/PY/T18-z0+.0))      # 땅금보다 아래에 그려진 것은 바닥에 눕힌다
plate('pile',0,.12,'root',gs=17.,zs=gnd(.12),fz=.03);plate('pcool',15,.132,'root',gs=17.,zs=gnd(.12),fz=.03)
def bodyw(b,x0,x1):
    """몸통은 안쪽이 기둥 겉면과 한 몸, 바깥쪽만 제 뼈로 움직인다(기둥이 돌아도 떨어져 보이지 않게)"""
    def f(X):
        k=smooth((X[:,0]-x0)/(x1-x0));o=[]
        for w,q in zip(smoothw(None,X),k):d={n:v*(1-float(q)) for n,v in w.items() if v*(1-q)>.004};d[b]=float(q);o.append(d)
        return o
    return f
plate('ulT',0,0.,bodyw('ulT',334,298),gs=16.,zs=lambda X:zD(X,.03));plate('mlT',0,0.,bodyw('mlT',326,288),gs=16.,zs=lambda X:zD(X,.03));plate('rT',0,0.,bodyw('rT',526,558),gs=14.,zs=lambda X:zD(X,.03))
for n,u,b in (('ulB',.045,'ulB'),('ulC',.055,'ulC'),('mlF',.05,'mlF'),('rB',.045,'rB'),('rC',.055,'rC')):plate(n,0,0.,b,gs=13.,zs=lambda X,u=u:zD(X,u))
for n,z,b in [('ulA',-.050,'ulA'),('ulF',-.030,'ulF'),('mlA',-.035,'mlA'),('urA',-.27,'urA'),('urF',-.25,'urF'),('rA',-.055,'rA'),('rF',-.035,'rF'),('blA',.08,'blA'),('brA',.08,'brA'),('clA',.15,'clA'),('clF',.165,'clF'),('crA',.15,'crA'),('crF',.165,'crF'),('hlF',.115,'hlF')]:plate(n,0,z,b,gs=13.)
for n,lo in (('ulH',-.035),('mlH',-.035),('rH',-.060)):plate(n,0,0.,n,gs=13.,zs=lambda X,lo=lo:zD(X,.040,lo))
for n,z,a,b,p_,q_ in [('ulP',-.012,'ulP','ulK',(221,366),(225,340)),('urP',-.24,'urP','urK',(571,264),(567,240)),('rP',-.02,'rP','rK',(618,572),(620,594)),('blP',.10,'blP','blK',(153,784),(150,758)),('brP',.10,'brP','brK',(679,764),(686,736))]:plate(n,0,z,split2(a,b,p_,q_),gs=9.)
plate('ulD',0,0.,'ulD',gs=9.,zs=lambda X:zD(X,.065));plate('rD',0,0.,'rD',gs=9.,zs=lambda X:zD(X,.065))
for n,z,b in [('hlP',.15,'hlP'),('hrP',.13,'hrP'),('clP',.175,'clP'),('crP',.175,'crP')]:plate(n,0,z,b,gs=9.)
for n,z,b in [('flA',.30,'flA'),('flF',.33,'flF'),('frA',.30,'frA'),('frF',.33,'frF'),('skl',.20,'skl'),('skr',.26,'skr')]:plate(n,0,z,b,gs=13.,zs=None)
plate('flP',0,.40,split2('flP','flK',(214,948),(198,974)),gs=9.);plate('frP',0,.40,split2('frP','frK',(574,952),(596,976)),gs=9.)
for q,(L,kd,sl,_x,_y,s_,m_,Z_,ti) in ARMS.items():
    M_=mapL(q);Zf=zL(q);A_=kd=='A';o=dict(M=M_,tint=ti,zs=Zf,gs=15.);d=.006
    plate('aU',sl,0.,q+'U',**{**o,'off':(0,0) if A_ else (63,-1)},name=q+'U')
    if A_:
        plate('aF',sl,d,q+'F',**o,name=q+'F')
        for n in('T','K2','K1'):plate('a'+n,sl,d*3 if n!='T' else d*1.6,q+n,**{**o,'gs':10.},name=q+n)
        plate('aH',sl,d*4,q+'H',**{**o,'gs':12.},name=q+'H')
    else:
        plate('bF',sl,d,q+'F',**o,name=q+'F');plate('bT',sl,d*2,q+'T',**{**o,'gs':10.},name=q+'T');plate('bK',sl,d*3,q+'K',**{**o,'gs':10.},name=q+'K');plate('bH',sl,d*4,q+'H',**{**o,'gs':12.},name=q+'H')
print('꼭짓점',C.M.n,'면',sum(len(f) for f in C.M.F),'뼈',len(R.order),round(time.time()-t0,1),'초')
# ================= 동작·정보·저장 =================
import boss_mo as MO
if __name__=='__main__':
    P9,N,U_,T_,W_,F_=C.M.arrays();SL=np.concatenate(C.M.slot);r4=lambda a:[round(float(x),4) for x in a]
    for ti in C.M.TI:ti[:,:3]=np.clip(ti[:,:3]*.72,0,1)
    C.M.SET=SL;C.M.GLOW=np.zeros(len(P9));json.dump(C.M.tag,open(OUT9+'/tags.json','w'));K=MO.Kin(R,ARMS);clips,meta=MO.all_clips(K);print('동작',len(clips),round(time.time()-t0,1),'초')
    X=dict(clips=meta,chains=[],tails={},rings=[],cols=[],
        kick={n:[0,s,0,w,z] for n,s,w,z in (('sp1',.10,15,.34),('sp3',-.16,17,.28),('sp5',.18,18,.24),('ulA',.30,11,.24),('urA',-.30,12,.22),('rA',.30,10,.24),('mlA',.22,9,.24),('ulH',-.30,14,.24),('rH',.30,15,.24),('mlH',.26,13,.24),('blA',.26,11,.24),('brA',-.26,12,.24))},
        card=dict(rest={'S':{},'F':{},'B':{}},keep='^(x9)$',fade=.14,grow=[q+'U' for q in ARMS],wind=dict(idle=.2,walk=.3,death=.1,burst=.4)),paint=dict(puppet=1,card=1,hot=1),
        feathers=[[*r4([*at.uv(n,0.,0.),*at.uv(n,1.,1.)]),round(m.shape[1]/m.shape[0],3),round(h/.52,3)] for n,(c,m,h) in CHIP.items()])
    A_=[0,1,2,3,1,2,3,4,4];B_=[1,2,3,4,3,4];HN={v:[q+'H' for q in MO.ANG[v]] for v in 'SFB'}      # 튀는 돌: 여덟아홉 점이 크기를 섞어 손끝에서 한 번에 흩어진다. 보기마다 그 보기의 손에서
    X['shed']=dict(atk1S=[[.862,10,['aH'],0,1.05,A_]],atk1F=[[.868,9,HN['F'],0,1.,A_]],atk1B=[[.868,8,HN['B'],0,1.,A_]],atk2S=[[.866,11,HN['S'],0,1.1,A_]],atk2F=[[.868,10,HN['F'],0,1.1,A_]],atk2B=[[.868,9,HN['B'],0,1.1,A_]],
        hitS=[[.03,10,['ulA','ulF','mlA','sp5'],-1,1.,B_]],hitF=[[.03,10,['sp2','sp3','sp4','sp5'],1,1.,B_]],hitB=[[.03,10,['sp2','sp3','sp4','sp5'],-1,1.,B_]],deathS=[[.05,10,['ulA','ulF','mlA','sp5'],-1,1.,B_],[1.06,10,['sp5','sp1'],0,1.,A_],[1.52,9,['sp1','sp3'],0,.9,A_]],deathF=[[.05,10,['sp3','sp4','sp5'],1,1.,B_],[1.06,10,['sp5','sp1'],0,1.,A_],[1.52,9,['sp1','sp3'],0,.9,A_]],deathB=[[.05,10,['sp3','sp4','sp5'],-1,1.,B_],[1.06,10,['sp5','sp1'],0,1.,A_],[1.52,9,['sp1','sp3'],0,.9,A_]])
    X['reach']={n:r4(R.T[n]-R.J[n]) for n in ['sp5','ulK','urK','rK','clP','crP','blK','brK']}
    X['reach'].update({q+'F':r4((R.T[q+'F']-R.J[q+'F'])*1.9) for q in 'ab'})      # 긴 팔이 뻗을 때 게임 그림판도 넓어지게: 손목 너머로 튀는 불티까지 담는다(boxchk.mjs 로 잰다)
    MO.extra(X,at,R,FP)
    b=io.BytesIO();Image.fromarray(at.im).save(b,'PNG',compress_level=1);Image.fromarray(at.im).save(OUT9+'/atlas.png',compress_level=1);pickle.dump(R,open(OUT9+'/rig.pkl','wb'))
    os.makedirs(OUT9+'/out',exist_ok=True);print(glb(OUT9+'/out/root.glb',R,C.M,b.getvalue(),clips,X),round(time.time()-t0,1),'초')
