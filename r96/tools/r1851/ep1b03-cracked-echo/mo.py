"""금이 간 비교잔영 동작. 걷지 않는다: 깃 자락을 헤엄치듯 뒤로 밀며 떠간다. 고개를 이쪽저쪽 기울여 견주어 보는 버릇이 있고, 칠 때마다 얼굴의 금이 벌어져 빛이 새며 자기 모습의 잔영이 어긋나 겹친다.
① 웅크렸다 날아들어 꿰뚫기: 몸을 말아 뒤로 물러났다가 화살처럼 눕혀 날아들며 손끝으로 꿰뚫는다  ② 솟구쳐 교차 할퀴기: 두 발톱을 머리 위로 엇갈려 들고 솟았다가 내리꽂으며 할퀸다  ③ 얼굴 벌리기: 두 손으로 갈라진 얼굴을 감싸 쥐고 웅크렸다가 활짝 벌리면 금에서 빛과 깃 조각이 쏟아졌다 되돌아온다"""
import sys,re;sys.path[:0]=['/tmp/b2/lib']
from mot import *
from card import EL,View
import eng,cv2,card
from scipy.ndimage import distance_transform_edt as edt
import numpy as np
VIS=dict(S=[1],SR=[2],SA=[3],SAb=[3],SX=[4],SXb=[4],SW=[5],SWb=[5],F=[6],FR=[7],FA=[8,9],FAb=[8,9],FX=[8,10],FXb=[8,10],B=[11],BR=[12],BA=[13,14],BAb=[13,14],BX=[13,15],BXb=[13,15])
TI=5.6;TW=1.5;LIFT=(.92,1.35);SAT=1.08
scale=lambda n:1. if n[:3]=='gh_' or '!crk' in n or n=='star' else .92 if 'head' in n or '!arm' in n or 'claw' in n or n.startswith('armL') else .8 if n=='body_S' else .72
TC=['c0','c1','c2','c3','c4'];KC=['kA','kB','kC','kD']
# ---------------- 원화마다 골반이 그려진 자리(m): 자세 글의 X, Y 는 골반이 있을 자리를 바로 적은 것
HP={};LOW=.12      # conf.LOW 와 같은 값
def at(v,L):
    """자세 글의 X= Y= (골반 자리 m)를 그 원화 기준 x y 로 바꾼다"""
    hx,hy=HP[v];o=[]
    for t,s in L:
        m=re.search(r'X=(\S+)',s);n=re.search(r'Y=(\S+)',s);X_=float(m[1]) if m else HP['F' if v[0]=='F' else 'B' if v[0]=='B' else 'S'][0];Y_=float(n[1]) if n else HP['F' if v[0]=='F' else 'B' if v[0]=='B' else 'S'][1]+LOW
        s=re.sub(r'[XY]=\S+ ?','',s);o.append((t,f'x={X_-hx:.4f} y={Y_-LOW-hy:.4f} '+s))
    return o
# ---------------- 잔영·파편·금
GH=dict(gSA1=('SA',-.26),gSA2=('SA',-.30),gSX1=('SX',-.26),gSX2=('SX',-.30),gSW1=('SW',-.24),gSW2=('SW',-.28),gFA1=('FA',-.26),gFA2=('FA',-.30),gBA1=('BA',-.30),gBA2=('BA',-.34))
GT=dict(gSA1=(1.28,.92,.72),gSA2=(.86,1.02,1.12),gSX1=(1.28,.92,.72),gSX2=(.86,1.02,1.12),gSW1=(1.28,.92,.72),gSW2=(.86,1.02,1.12),gFA1=(1.28,.92,.72),gFA2=(.86,1.02,1.12),gBA1=(1.28,.92,.72),gBA2=(.86,1.02,1.12))      # 반은 붉은 갈색, 반은 잿빛으로 갈라진다
MAG=bool(eng.os.environ.get('MAG'))      # 검사용: 메운 팔뿌리를 자홍으로 칠해 밖으로 비치는 자리를 센다
TAIL=dict(SA=[[(352,700),(250,741),(185,795),(146,868),(146,910),(180,900),(232,852),(300,774),(350,732)]],F=[[(455,626),(454,682),(474,728),(505,770),(562,818),(550,780),(530,735),(514,680),(502,622)]],B=[[(462,628),(461,690),(480,732),(514,758),(532,742),(522,690),(506,636)],[(506,700),(522,772),(574,814),(562,770),(542,720)]])
NS=16;SH=[f'z{i:02d}' for i in range(NS)];rs=np.random.RandomState(11);RN=rs.rand(NS,5)
GS=.40      # 잔영 그림의 크기. 카드 셰이더는 비치는 점을 버리므로(반투명 없음) 세 점에 하나만 남긴 그물 그림으로 두면, 두 배로 찍어 반으로 줄이는 게임에서 옅은 그림자처럼 보인다
def ghost_piece(c,v):
    a=eng.pic(c,v).copy();a[...,:3]*=a[...,3:]/255;n=int(1024*GS);a=cv2.resize(a,(n,n),interpolation=cv2.INTER_AREA);A=a[...,3];a[...,:3]/=np.maximum(A[...,None]/255,1e-3);yy,xx=np.mgrid[0:n,0:n];al=((A>120)&((xx+2*yy)%3==0)).astype(np.float32);ys,xs=np.where(A>120);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
    im=np.dstack([np.clip(a[y0:y1,x0:x1,:3],0,255),al[y0:y1,x0:x1]*255]).astype(np.float32);h=np.zeros(im.shape[:2],np.float32);return dict(n=f'gh_{v}',PX=c.ART[v]['PX']*GS,x0=x0,y0=y0,im=im,h=h,u=h.copy())
_K={}
def far(c,v):
    """그 원화의 갈라진 금에서 떨어진 거리(점). 얼굴의 금은 검은 틈을 줄마다 따라 내려가며 찾고, 등의 금은 conf 의 줄을 쓴다"""
    if v in _K:return _K[v]
    a=eng.pic(c,v);K=np.zeros(a.shape[:2],np.uint8)
    if v=='BA':
        for p,q in zip(c._cb[:-1],c._cb[1:]):cv2.line(K,p,q,1,3)
    else:
        x,y0,y1=dict(SA=(662.,158,286),FA=(556.,45,232))[v];L=a[...,:3]@np.array([.3,.59,.11]);A=a[...,3]>200
        for y in range(y0,y1):
            X=np.arange(int(x)-26,int(x)+26);m=(L[y,X]<52)&A[y,X];z=np.flatnonzero(np.diff(np.r_[0,m.astype(int),0]));S=[(X[i],X[j-1]) for i,j in zip(z[::2],z[1::2]) if j-i>=2]
            if not S:continue
            l,q=min(S,key=lambda e:0 if e[0]<=x<=e[1] else min(abs(e[0]-x),abs(e[1]-x)))
            if (l<=x<=q or min(abs(l-x),abs(q-x))<=12) and q-l<=44:K[y,l:q+1]=1;x=.5*x+.25*(l+q)
    _K[v]=edt(K==0);return _K[v]
def amber(c,v,x,x0,y0):
    """금 둘레의 빛: 원화의 가는 금빛 테가 게임 크기(다섯 점이 한 점)에서 흰 살갗에 묻히므로, 같은 금빛을 테 둘레로 조금 넓게 번지게 한다. 검은 틈은 그대로"""
    h,w=x.shape[:2];d=far(c,v)[y0:y0+h,x0:x0+w];L=(x[...,:3]@np.array([.30,.59,.11],np.float32))/255;k=(.88*np.exp(-(d/6.5)**2)+.30*np.exp(-(d/15.)**2))*np.clip((L-.16)/.26,0,1)*(d>0);k=np.clip(k,0,.92)[...,None].astype(np.float32);o=x.copy();lit=np.clip(.30+.74*L,0,1)[...,None]
    u=np.clip((d-2.)/9.,0,1)[...,None].astype(np.float32);u=u*u*(3-2*u);o[...,:3]=np.clip(x[...,:3]*(1-k)+k*lit*(np.array([262,206,112],np.float32)*(1-u)+np.array([226,120,36],np.float32)*u),0,255);return o      # 틈 곁은 달아오른 노란빛, 바깥은 식은 붉은 금빛
def star(c):
    """원화(뒤에서 본 치는 그림)의 등에 빛나는 금 줄기를 떠서 한 점에서 뻗어 나가게 돌려 모은 그림"""
    a=eng.pic(c,'BA');cb=np.array(c._cb,float);H=np.zeros((1024,1024),np.float32)
    for (x0,y0),(x1,y1) in zip(cb[:-1],cb[1:]):cv2.line(H,(int(x0),int(y0)),(int(x1),int(y1)),1.,17)
    L=a[...,:3]@np.array([.36,.46,.18],np.float32);g=np.clip((L-138)/60,0,1)*np.clip((a[...,0]-a[...,2]-4)/24,0,1)*H*(a[...,3]/255);N=512;O=np.zeros((N,N),np.float32);yy,xx=np.mgrid[0:N,0:N];r=np.hypot(xx-N/2,yy-N/2)/(N/2)
    X0=(xx-N/2)/(N/2);
    for n_,(an,k,q) in enumerate([(6,2.5,8),(41,1.5,9),(72,2.3,9),(107,1.6,8),(145,2.4,8),(178,1.4,9),(206,2.2,9),(240,1.6,8),(271,2.5,8),(303,1.5,9),(333,2.1,9)]):
        x,y=cb[q];x2,y2=cb[-1];b=math.degrees(math.atan2(y2-y,x2-x));M=cv2.getRotationMatrix2D((x,y),b,k*.92);M[:,2]+=np.array([N/2-x,N/2-y]);w=cv2.warpAffine(g,M,(N,N),flags=cv2.INTER_LINEAR);w=cv2.GaussianBlur(w,(0,0),sigmaX=12.,sigmaY=1.8)      # 결을 따라 이어 끊긴 점을 없앤다
        if n_%3==1:w=w[::-1]
        Y0=(yy-N/2)/(N/2);e=.56+.19*k;w=w/max(w[:,N//2:].max(),1e-3)*np.exp(-(Y0/.10)**4);w=np.maximum(w,np.clip(1.15-X0/.30,0,1)*np.exp(-(Y0/(.012+.005*k))**2));w=np.clip((w-.24-.62*np.clip(X0/e,0,1)**1.5)/.15,0,1)*np.clip((X0+.02)/.04,0,1)*(X0<e)
        k_,l_,st_,_c=cv2.connectedComponentsWithStats((w>.3).astype(np.uint8));ok=np.zeros(k_,bool);ok[np.unique(l_[N//2-10:N//2+10,N//2:N//2+30])]=True;ok[0]=False;w=w*cv2.GaussianBlur(cv2.dilate(ok[l_].astype(np.uint8),np.ones((7,7),np.uint8)).astype(np.float32),(0,0),1.)
        M=cv2.getRotationMatrix2D((N/2,N/2),-an,1.);O=np.maximum(O,cv2.warpAffine(w.astype(np.float32),M,(N,N),flags=cv2.INTER_LINEAR))
    O=np.maximum(O,np.clip((.055-r)/.02,0,1))
    core=O*(.66-.36*np.clip(r/.80,0,1));halo=np.clip(cv2.GaussianBlur(O,(0,0),9)*1.5,0,1)*.27;bloom=np.clip(1-r/.20,0,1)**1.2*.6;A_=np.clip(np.maximum(np.maximum(core,halo),bloom),0,1);k=np.clip(O*(1.1-.5*r)+bloom,0,1)[...,None];return np.array([140,46,5],np.float32)*(1-k)+np.array([176,86,24],np.float32)*k,A_      # 빛살 셰이더가 금빛을 더해 밝히므로 어두운 붉은 금빛으로 둔다(밝게 두면 넘쳐서 흰빛 → 게임에서 잿빛)
def rig(b):
    C=b.C;R=C.R;c=b.c;A=c.ART
    for v,a in A.items():
        h=C.pt[v].get('hips') if v!='S' else C.pt['S']['hips']
        if h is not None:HP[v]=(float(h[0][0]),float(h[0][1]))
    for n,(v,z) in GH.items():R.add(n,R.J['hips']+np.array([0,0,z]),R.T['hips']+np.array([0,0,z]),'hips')
    for i,n in enumerate(SH):z=(.24 if i%2 else -.2);R.add(n,np.array([0,1.6+z*math.tan(EL),z]),np.array([.2,1.6+z*math.tan(EL),z]),'root')
    for n,(v,pa,p,q) in c.CRK.items():      # 금의 뼈: 그 원화에서 금이 놓일 자리를 쉬는 자세로 되돌려 둔다
        P,Q=C.V[v]([p,q]);a,o=C.mat(v,pa);r=lambda x:R2(-a)@(x-o)+R.J[pa][:2];R.add(n,np.r_[r(P),0.],np.r_[r(Q),0.],pa)
        for w in A:C.pt[w].pop(n,None)
        C.pt[v][n]=(P,Q)
        if v=='S':C.pt['S'][n]=(P,Q)
    from_s=[('chA','FA',[(416,611),(450,601),(495,593),(528,574),(546,538),(530,536),(505,552),(478,570),(450,587)],.19,90),('chB','FA',[(326,809),(345,786),(380,759),(420,736),(449,716),(440,698),(405,711),(370,734),(342,768)],.14,0),('chC','FA',[(374,529),(430,539),(480,538),(512,526),(530,506),(500,499),(465,506),(430,516),(400,523)],.20,90),('chD','S',[(422,84),(414,100),(414,128),(424,142),(428,120)],.12,0)]
    for n,v,P,h,r in from_s:b.chip(n,v,P,h,r)
    im,al=star(c);b.at.put('star',cv2.resize(im,(256,256),interpolation=cv2.INTER_AREA),cv2.resize(al,(256,256),interpolation=cv2.INTER_AREA),20)
    # 몸은 한 장이지만 뼈 무게는 나눈 부위(머리·두 팔·몸) 안에서만 섞는다: 뺨 옆의 손이 머리를, 자락 옆의 손이 깃을 끌고 다니지 않게
    plate=C.plate;seg0=card.segd;ZL=dict(armR=.05,armL=.10,head=.03)
    REC=C.REC={};ROOT=dict(armL_SR=((590,392),.17,74.))
    def plateL(n,v,slot,z,W,**k):
        zo=k.get('zs');X_=[]
        def zr(X):
            X_[:]=[X.copy()];o=0. if zo is None else zo(X)
            if n in ROOT:(x,y),e,R=ROOT[n];u=np.clip(1-np.hypot(X[:,0]-x,X[:,1]-y)/R,0,1);o=o-e*u*u*(3-2*u)*1.35      # 손은 앞에 두고 팔뿌리만 가슴깃 뒤로 넣는다
            return o
        q=plate0(n,v,slot,z,W,**{**k,'zs':zr});t,i,j=C.M.tag[-1];REC[(i,j)]=(n,X_[0]);return q
    def plate0(n,v,slot,z,W,**k):
        if not n.startswith('body_') or isinstance(W,dict):return plate(n,v,slot,z,W,**k)
        N,l=eng.lab(c,n[5:]);i=edt(l<0,return_distances=False,return_indices=True);l=l[i[0],i[1]];L=list(W);V_=C.V[v];PX,PY=V_.PX,V_.PY;cnt=[0]
        def pen(b,q):
            arm=b[-1] if b[:-1] in('arm','fore','hand') else None
            if q in('armR','armL'):return 1. if arm==q[-1] else 1.25 if b=='chest' else 60.
            if q=='head':return 1. if b in('head','neck') else 60.
            return (2.2 if b[:3]=='arm' else 60.) if arm else 2.6 if b=='head' else 1.
        T=np.array([[pen(b,q) for q in N] for b in L]);G_=[]
        # 큰 꼬리깃 한 장은 가운데 자락(c2)만 끈다: 옆 자락과 섞이면 엇갈려 휠 때 깃이 실처럼 눌리거나 부푼다
        for P9 in TAIL.get(n[5:],[]):m9=np.zeros((1024,1024),np.float32);cv2.fillPoly(m9,[np.array(P9,np.int32)],1.);G_.append(cv2.GaussianBlur(m9,(0,0),5.))
        G9=np.max(G_,0) if G_ else None
        def seg(P,a_,b_):
            x=np.clip(np.round(P[:,0]*PX+V_.cx).astype(int),0,1023);y=np.clip(np.round(V_.gy-P[:,1]*PY).astype(int),0,1023);j=cnt[0];cnt[0]+=1;return seg0(P,a_,b_)*T[j][l[y,x]]*(1. if G9 is None or L[j][:2]=='c2' else 1+2.6*G9[y,x])
        zo=k.get('zs');M=[(ZL[q],cv2.GaussianBlur((l==N.index(q)).astype(np.float32),(0,0),11.)) for q in N if q in ZL]
        def zs(X):
            x=np.clip(np.round(X[:,0]).astype(int),0,1023);y=np.clip(np.round(X[:,1]).astype(int),0,1023);return sum(h*g[y,x] for h,g in M)+(0 if zo is None else zo(X))
        k['zs']=zs;card.segd=seg
        try:return plate(n,v,slot,z,W,**k)
        finally:card.segd=seg0
    C.plate=plateL
    old=b.art
    def art(D,*a,**k):
        # 게임 화면에서 2D 와 재어 맞춘 밝기: 치는 그림들은 가운데 밝기가 13 점쯤 높고 밝은 데가 낮아 밋밋했다(골은 어둡게, 테는 밝게)
        for n,q in D.items():
            v=n.split('_')[-1];g=None if '!crk' in n else (1.12,1.07) if v=='S' else (1.02,1.04) if v in('F','B') else (1.24,1.08) if v in('SA','FA') else (1.15,1.08) if v in A else None
            if g:
                x=q['im'];L=np.clip(x[...,:3]@np.array([.30,.59,.11],np.float32)/255,1e-3,1);A_=x[...,3]/255;bl=lambda s:cv2.GaussianBlur(L*A_,(0,0),s)/np.maximum(cv2.GaussianBlur(A_,(0,0),s),1e-3)
                # 깃과 깃 사이 골이 게임 크기(원화의 다섯 점이 한 점)에서 뭉개지지 않게, 한두 점 너비의 밝고 어두움만 벌린다
                kk=.75 if v=='S' else .30 if v in('F','B') else .18;L2=np.clip(L**g[0]*g[1]+kk*(cv2.GaussianBlur(L,(0,0),1.6)-bl(13.)),.05,1);x=x.copy();c3=x[...,:3]*np.clip(L2/L,0,1.3)[...,None];g3=(c3@np.array([.30,.59,.11],np.float32))[...,None];w3=(np.clip((c3[...,0]-c3[...,2]-12)/26,0,1)*np.clip((L2-.17)/.10,0,1)*np.clip((c3[...,1]-.70*c3[...,2]-.22*c3[...,0])/12,0,1))[...,None]      # 붉은 갈색 반쪽만 조금 더 붉게(잿빛 반쪽은 그대로): 두 빛깔이 게임 크기에서 갈려 보이게
                x[...,:3]=np.clip(g3+(c3-g3)*(1+.30*w3*(v not in('SA','FA','BA'))),0,255);D[n]={**q,'im':x}
        for n in('armL_FA','!claw_FAm'):      # 화면으로 뻗는 손은 크게 찍혀 마디의 검은 골이 얼룩으로 보인다: 골만 들어 올리고 손가락의 둥근 명암은 남긴다
            q=D[n];x=q['im'].copy();A_=x[...,3]/255;L=x[...,:3]@np.array([.30,.59,.11],np.float32)/255;b_=cv2.GaussianBlur(L*A_,(0,0),9.)/np.maximum(cv2.GaussianBlur(A_,(0,0),9.),1e-3);L2=np.where(L<b_,L+.55*(b_-L),L+.10*(L-b_));x[...,:3]=np.clip(x[...,:3]*(L2/np.maximum(L,.03)).clip(0,2.6)[...,None],0,255);D[n]={**q,'im':x}
        for n,q in D.items():      # 금 둘레의 빛
            w=n.split('_')[-1]
            if w in('SA','FA','BA') and ('!crk' in n or n.startswith(('head','body','!hd','!head'))):D[n]={**q,'im':amber(c,w,q['im'],q['x0'],q['y0'])}
        for n,q in D.items():      # 팔뿌리를 어깨깃 밑으로 이어 메운 자리는 그늘로: 밝은 단면이 겨드랑이에 비치지 않게
            if n.startswith(('armR_','armL_')):
                o=cv2.morphologyEx((q['u']>.5).astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8)).astype(np.float32);x=q['im'].copy();x[...,:3]*=(1-.76*cv2.GaussianBlur(cv2.dilate(o,np.ones((5,5),np.uint8)),(0,0),2.4))[...,None];x[...,:3]=np.where((o>.5)[...,None]&MAG,(255,0,255),x[...,:3]);D[n]={**q,'im':x}
        for v in sorted({v for v,_ in GH.values()}):D[f'gh_{v}']=ghost_piece(c,v)
        return old(D,*a,**k)
    b.art=art
from card import R2
def plates(b):
    C=b.C;A=b.c.ART
    for n,(v,z) in GH.items():
        k=len(C.M.TI);w=f'gv{v}';a=A[v];C.V[w]=View(a['PX']*GS,a['cx']*GS,a['gy']*GS);C.pt[w]=C.pt[v];C.plate(f'gh_{v}',w,a['slot'],z,{n:1},gs=30,name=n);C.M.TI[k][:,:3]=np.array(GT.get(n,(1,1,1)))
    L=['!lfA_FA','!lfB_FA','!lfC_FA','!lfD_FA'];T=dict(zip(L,(((607,516),(409,682)),((544,540),(416,611)),((446,706),(326,809)),((528,508),(374,529)))))
    for i,n in enumerate(SH):
        q=L[(i*5+i//4)%4];w=f'z{i}';p0,p1=map(np.array,T[q]);C.V[w]=View((1000 if q=='!lfA_FA' else 800)/(1.0+.45*RN[i,0]),548,1056);C.pt[w]={};m=(p0+p1)/2;d=(p1-p0)/np.linalg.norm(p1-p0)*50;C.paint(w,**{n:(m,m+d)});k=len(C.M.TI);C.plate(q,w,0,0.,{n:1},gs=22,name=f'shard{i}',zs=lambda x,z=b.C.R.J[n][2]:np.full(len(x),z),lift=False);C.M.TI[k][:,:3]=np.array([1.38,1.06,.74] if i%2 else [1.10,1.12,1.14])      # 깃 조각도 반은 붉은 금빛, 반은 잿빛
    # 금은 스스로 빛난다: 공용 틀은 빛 몫을 0 으로 두므로 금 조각만 1 로 돌려놓는다
    G=np.zeros(C.M.n)
    for t,i,j in C.M.tag:
        if t.startswith('!crk'):G[i:j]=.55
        if t.startswith('shard'):G[i:j]=.45
    for (i,j),(n,X_) in C.REC.items():      # 원화에 그려진 금 둘레도 치는 순간 스스로 밝아진다
        w=n.split('_')[-1]
        if w in('SA','FA','BA') and '!crk' not in n and n.startswith(('head','body','!h')):
            d=far(b.c,w);x=np.clip(np.round(X_).astype(int),0,1023);G[i:j]=np.maximum(G[i:j],.50*np.exp(-(d[x[:,1],x[:,0]]/16.)**2))
    base=C.M.__class__;C.M.__class__=type('Lit',(base,),dict(GLOW=property(lambda s:G,lambda s,v:None)))
def X(b):
    (u0,v0),(u1,v1)=b.at.uv('star',0.,0.),b.at.uv('star',1.,1.);tip=['kA1','kB1','c0','c1'];hem=['c01','c11','c31','c41'];fc=[.075,.165,.2];tl=[.20,0,.1];N=dict(w=.35,fd=1.2)
    for n in hem+tip:assert n in b.C.R.J or n in b.C.pc,n
    tip=['kA1','kB1','kD1'];suns=dict(uv=[round(float(q),5) for q in (u0,v0,u1,v1)],clips=dict(
        # 머리의 별은 몸 뒤(z 음수)에서 뻗어 금을 가리지 않는다. 몸 앞에 겹치는 것은 .28 아래
        atk1=[dict(t=.79,b='head',p=fc,s0=.31,s1=1.12,life=.26,a=.50,z=-.36,**N),dict(t=.855,b='handL',p=tl,r=.6,s0=.31,s1=1.25,life=.30,a=.55,**N)],
        atk2=[dict(t=.34,b='head',p=fc,s0=.19,s1=.80,life=.34,a=.42,z=-.36,**N),dict(t=.80,b='head',p=fc,r=.8,s0=.31,s1=1.0,life=.24,a=.46,z=-.36,**N),dict(t=.855,b='handL',p=tl,r=.3,s0=.31,s1=1.12,life=.28,a=.50,**N),dict(t=.885,b='handR',p=tl,r=1.4,s0=.31,s1=1.25,life=.30,a=.55,**N)],
        cast=[dict(t=.30,b='head',p=fc,s0=.12,s1=.80,life=.55,a=.42,z=-.36,**N),dict(t=.965,b='head',p=fc,r=.2,s0=.44,s1=2.75,life=.56,a=.56,z=-.42,w=.25,fd=1.0),dict(t=1.02,b='head',p=fc,r=.9,s0=.25,s1=1.55,life=.50,a=.40,z=-.38,w=-.3,fd=1.1)],
        atk1F=[dict(t=.79,b='head',p=fc,s0=.31,s1=1.12,life=.26,a=.50,z=-.36,**N),dict(t=.855,b='handL',p=tl,r=.6,s0=.38,s1=1.44,life=.28,a=.55,z=.09,**N)],
        atk2F=[dict(t=.34,b='head',p=fc,s0=.19,s1=.80,life=.34,a=.42,z=-.36,**N),dict(t=.80,b='head',p=fc,r=.8,s0=.31,s1=1.0,life=.24,a=.46,z=-.36,**N),dict(t=.855,b='handL',p=tl,r=.3,s0=.38,s1=1.25,life=.28,a=.50,z=.09,**N),dict(t=.885,b='handR',p=tl,r=1.4,s0=.38,s1=1.31,life=.30,a=.55,z=.09,**N)],
        hit=[dict(t=.015,b='head',p=fc,s0=.19,s1=.75,life=.2,a=.46,z=-.36,**N)],death=[dict(t=.03,b='head',p=fc,s0=.25,s1=1.35,life=.42,a=.54,z=-.36,**N)]))
    A_=[0,1,2]
    return dict(kick={n:[0,s,0,w,z] for n,s,w,z in(('spine',.14,12,.34),('chest',.20,13,.32),('head',-.30,15,.26),('armR',.18,9,.24),('armL',.24,9,.24))},rings=[dict(c=TC,k=.30,max=1.5,min=.5,open=1)],
        card=dict(keep='^(z\\d)',aim=.36,wind=dict(idle=.7,walk=1.4,death=.1,burst=.4),grow=['chest','armL','armR','foreL','foreR',*GH,*SH,*b.c.CRK]),hover=dict(r=.46,a=.42,y=1.25),suns=suns,
        shed=dict(atk1=[[.80,4,[*tip,*hem],-1,.9,A_],[.87,4,['handL','kA1'],-1,1.,A_]],atk2=[[.50,3,hem,0,.8,A_],[.87,8,['handL','handR',*tip],0,1.1,A_]],cast=[[.98,8,['head','kA1','kC1'],0,1.5,[0,1,2,3]]],hit=[[.03,4,['head','chest','kA1'],-1,.9,[0,1,3]]],death=[[.06,5,['head','chest',*tip],-1,.9,[0,1,3]],[1.18,9,[*hem,*tip],0,1.,A_],[1.6,5,['chest','head',*tip],0,.7,A_]]))
# ---------------- 깃 자락(사슬)
CHAINS={**{n:dict(w=[7.0,6.6,6.0,6.4,6.9][j],c=3.6,g=0,wind=1.,gm=.28,max=[20,20,17,20,20][j],up=.72,taper=.90,fl=-.07) for j,n in enumerate(TC)},**{n:dict(w=7.4,c=3.0,g=0,wind=1.2,gm=.34,max=22,up=.35,taper=.93) for n in KC}}
SEG=dict(c0=3,c1=3,c2=4,c3=3,c4=3,kA=2,kB=2,kC=2,kD=2)
def swim(T,per,k=1.,bias=0.,v='S'):
    """물결: 뿌리에서 끝으로 갈수록 크게, 늦게. bias: 뒤로 끌리는 만큼(도)"""
    o={}
    for j,n in enumerate(TC):
        m=SEG[n];A=([1.6,4.2,7.5,10.5] if v=='S' or per!=1 else [4.2,4.2,5.2,9.4])[:m];q=1.15 if j in(0,4) and v=='S' else 1.;s=1 if v=='S' else (-1 if j<2 else 1 if j>2 else .3) if bias else 1
        o[n]=wave(m,[k*q*x for x in A],per,T,ph=j*(.55 if bias else .45 if per==1 else 1.1),lag=.95 if v=='S' or per!=1 else .52,bias=[s*bias*x for x in([.9,1.,.7,.4] if v=='S' else [.5,.5,.4,.3])][:m])
    for j,n in enumerate(KC):o[n]=wave(2,[k*2.2,k*5.],per,T,ph=1.3+j*1.6,lag=.8,bias=[bias*.35*(1 if v=='S' else 0)]*2)
    return o
def bends(**k):
    """사슬을 일부러 휘게: 이름=[(시각, 마디마다 도)…]. 'c' 는 다섯 자락 모두, 숫자 하나면 첫 마디에 크게 나눈다"""
    o={}
    for n,L in k.items():
        for m in (TC if n=='c' else KC if n=='k' else [n]):
            w=[.55,.9,.8,.6] if m[0]=='c' else [.8,.6];o[m]=[[round(t,3),*([round(a*x,2) for x in w[:SEG[m]]] if not hasattr(a,'__len__') else (list(a)+[0]*4)[:SEG[m]])] for t,a in L]
    return o
def show(*w,s=1.,o=.03):
    """(뼈, 켜는 때, 끄는 때[, 크기])"""
    r={}
    for q in w:
        n,a,b=q[:3];z=q[3] if len(q)>3 else s;r.setdefault(n,[[0,.001]]);r[n]+=[[round(a-.002,4),.001],[a,z],[b,z],[round(b+o,3),.001]]
    return r
def crack(n,*K):
    """금이 벌어지는 크기: (시각, 크기)…"""
    return {n:[[0,.001] if K[0][0]>0 else [0,K[0][1]],*[[t,max(z,.001)] for t,z in K if t>0]]}
HIDE={n:[[0,.001]] for n in [*GH,*SH,'crS','crR','crF','crQ','crB','crP']}
# ================= 떠 있기 · 떠가기 =================
def idle(v):
    g=dict(S=1.,F=.6,B=.6)[v];m=-1 if v=='B' else 1
    def f(t):
        a=PI2*t/TI;b=2*a;n=tick(t,3.75,.42,TI);n2=tick(t,1.05,.36,TI)      # 견주어 보기: 고개를 이쪽으로 갸웃, 한참 뒤 저쪽으로
        c=dict(y=.030*S_(b-1.2)+.012*S_(a),x=.018*S_(a)*(1 if v=='S' else 1.5),hips=1.*S_(a-.2)*g,spine=1.1*S_(b-1.5)*g,chest=1.9*S_(b-2.)*g+.7*S_(a-.6),neck=-.8*S_(b-2.3)*g)
        if v=='S':c.update(head=-1.8*S_(a-1.1)-9*n+5*n2,neck=-.8*S_(b-2.3)-3*n+2*n2,armL=4.*S_(b-1.5)+2.*S_(a-.5)+3*n,foreL=3.2*S_(b-2.2)+6*n,handL=6*S_(b-2.9)+13*n-6*n2,armR=2.4*S_(b-1.7),foreR=2.8*S_(b-2.4),handR=6.*S_(b-3.1)-5*n)
        else:
            c['head']=(2.4*S_(a-1.1)+8*n-5*n2)*m
            for s,q in(('R',-1),('L',1)):c['arm'+s]=q*(3.2*S_(b-1.5)+1.6*S_(a));c['fore'+s]=q*(3.2*S_(b-2.2));c['hand'+s]=q*(6*S_(b-2.9)+8*n)
        return c
    return f
def walk(v):
    m=-1 if v=='B' else 1
    def f(t):
        a=PI2*t/TW;b=2*a
        if v=='S':return dict(x=.035*S_(a+.3),y=-.05+.055*S_(a-1.1),hips=-9-3.*S_(a-.2),spine=-3-2.2*S_(a-.8),chest=-4-3.6*S_(a-1.3),neck=3+1.6*S_(a-1.8),head=8+3.4*S_(a-2.3),armL=-9+7*S_(a-1.3),foreL=6*S_(a-2.),handL=-4+10*S_(a-2.7),armR=-6+6*S_(a-1.4),foreR=-3+6*S_(a-2.1),handR=8*S_(a-2.8))
        c=dict(x=.085*S_(a),y=-.03+.045*S_(b-1.),hips=5.*S_(a-.4),spine=2.8*S_(a-1.),chest=-4.6*S_(a-.5)+1.4*S_(b-1.2),neck=-1.8*S_(a-1.2),head=-3.6*S_(a-1.5))
        for s,q in(('R',-1),('L',1)):c['arm'+s]=q*(-4+6*S_(b-1.2))+7*S_(a-1.);c['fore'+s]=q*6*S_(b-1.9)+3*S_(a-1.6);c['hand'+s]=q*9*S_(b-2.6)
        return c
    return f
def GR(*D):
    o={}
    for d in D:
        for k,v in d.items():assert k not in o,k;o[k]=v
    return o
# ================= ① 웅크렸다 날아들어 꿰뚫기 =================
def atk1(v):
    T=1.86;c1=.30;c2=.76;out=1.40
    if v=='S':
        s0=[(0,''),(.12,'X=-.02 Y=1.405 hi=3 sp=2 ch=5 nk=2 he=-3 aL=9,6,8 aR=4,6,4'),(c1,'X=-.10 Y=1.21 hi=-9 sp=-7 ch=-9 nk=-3 he=1 aL=16,56,24 aR=-24,74,18')]
        s1=[(c1,'X=-.12 Y=1.20 hi=9 sp=5 ch=7 nk=2 he=2 aL=-14,-14,-10 aR=8,6,4'),(.46,'X=-.38 Y=1.05 hi=0 sp=-1 ch=-2 he=-3 aL=6,8,10 aR=-3,-3,-4'),(.66,'X=-.56 Y=.995 hi=4 sp=1 ch=1 nk=-1 he=-6 aL=11,15,18 aR=-7,-6,-8'),(c2,'X=-.50 Y=1.02 hi=-7 sp=-3 ch=-5 he=5 aL=-2,4,6 aR=2,0,0')]
        s2=[(c2,'X=-.48 Y=1.08 hi=-8 sp=5 ch=7 nk=-3 he=-8 aL=-10,-8,-10 aR=12,8,4'),(HIT,'X=-.17 Y=.87 hi=-27 sp=-3 ch=-2 nk=4 he=13 aL=2,1,1 aR=-13,-8,-4'),(.95,'X=-.11 Y=.84 hi=-30 sp=-4 ch=-3 nk=5 he=16 aL=4,2,-5 aR=-18,-12,-10'),(1.16,'X=-.15 Y=.90 hi=-24 sp=-2 ch=-1 nk=4 he=11 aL=2,0,4 aR=-10,-6,2'),(out,'X=-.07 Y=1.13 hi=-4 sp=3 ch=5 he=0 aL=-14,-10,-8 aR=6,4,4')]
        s3=[(out,'X=-.07 Y=1.19 hi=-20 sp=-8 ch=-11 nk=-2 he=-2 aL=50,-36,-5 aR=-5,34,4'),(1.64,'X=-.03 Y=1.405 hi=2.5 sp=1 ch=3 he=-3 aL=6,4,6 aR=4,4,4'),(T,'')]
        gr=GR({'armL':[[0,1],[c2-.001,1],[c2,.74],[HIT,1.10],[.95,1.14],[1.16,1.05],[out-.001,.86],[out,1]]},crack('crR',(.40,.05),(.62,.75),(.75,1.05)),show(('gSA1',.785,.97),('gSA2',.80,.93)))
        def ex(t,i):
            u=max(0.,min(1.,(t-.785)/.115));o={'@gSA1':(-.20+.06*u,.02),'@gSA2':(-.44+.14*u,.05)}
            if .40<t<.75:o['hips']=.5*S_(t*88);o['chest']=.7*S_(t*88+1)
            return o
        bd=bends(c=[(0,0),(.14,6),(c1,-8),(.46,-14),(.68,-20),(c2,-6),(.88,4),(1.05,-10),(1.30,-14),(out,-15),(1.55,15),(1.72,-6),(T,0)])
        return make(K,None,T,[(0,'S',VIS['S'],at('S',s0)),(c1,'SR',VIS['SR'],at('SR',s1)),(c2,'SA',VIS['SA'],at('SA',s2)),(out,'S',VIS['S'],at('S',s3))],ex,snap=.74,hit=HIT,grow=gr,bend=bd)
    if v=='F':
        s0=[(0,''),(.12,'Y=1.31 ch=1 he=-3 aR=-10,-6,-6 aL=10,6,6'),(c1,'X=.02 Y=1.15 hi=2 ch=4 he=-6 aR=-16,-10,-8 aL=-6,-10,-8')]
        s1=[(c1,'X=.02 Y=1.15 hi=-1 ch=-2 he=5 aR=10,6,0 aL=-6,-4,0'),(.48,'X=.06 Y=1.03 hi=-3 sp=-2 ch=-5 he=6 aR=-6,-8,-8 aL=8,8,8'),(.67,'X=.08 Y=.99 hi=-4 sp=-3 ch=-7 he=8 aR=-9,-12,-12 aL=12,12,12'),(c2,'X=.05 Y=1.04 hi=0 ch=0 he=0 aR=0 aL=0')]
        s2=[(c2,'X=.05 Y=1.16 hi=-2 sp=-2 ch=-5 he=6 aL=26,8,4 aR=-10,-6'),(HIT,'X=-.27 Y=.80 hi=1 sp=1 ch=3 he=-5 aL=-70,-8,-6 aR=20,8,2'),(.96,'X=-.29 Y=.74 hi=2 sp=1 ch=4 he=-7 aL=-78,-10,-10 aR=24,10,4'),(1.16,'X=-.26 Y=.82 hi=1 sp=1 ch=3 he=-4 aL=-69,-7,-4 aR=17,6,2'),(out,'X=.0 Y=1.08 hi=0 ch=0 he=2 aL=-14,-4,0 aR=2')]
        s3=[(out,'X=.0 Y=1.12 hi=-1 ch=-3 he=3 aR=10,8,6 aL=-14,-8,-4'),(1.64,'Y=1.31 ch=.8 he=-2 aR=-4,-3,-3 aL=4,3,3'),(T,'')]
        gr=GR({'chest':[[0,1],[c2-.001,1],[c2,.74],[.80,.80],[HIT,1.05],[.96,1.08],[1.16,1.0],[out-.001,.74],[out,1]],'armL':[[0,1],[c2-.001,1],[c2,.80],[HIT,1.27],[.96,1.34],[1.16,1.28],[out-.001,1.0],[out,1]]},crack('crQ',(.40,.05),(.62,.7),(.75,1.)),show(('gFA1',.785,.97,.88),('gFA2',.80,.93,.82)))
        def ex(t,i):
            u=max(0.,min(1.,(t-.785)/.115));o={'@gFA1':(-.16+.05*u,.12-.03*u),'@gFA2':(.18-.05*u,.22-.06*u)}
            if .40<t<.75:o['hips']=.5*S_(t*88);o['chest']=.7*S_(t*88+1)
            return o
        bd=bends(c=[(0,0),(c1,6),(.66,12),(c2,4),(.90,-27),(1.2,-15),(1.46,8),(1.68,-3),(T,0)])
        return make(K,None,T,[(0,'F',VIS['F'],at('F',s0)),(c1,'FR',VIS['FR'],at('FR',s1)),(c2,'FA',VIS['FA'],at('FA',s2)),(out,'F',VIS['F'],at('F',s3))],ex,snap=.74,hit=HIT,grow=gr,bend=bd)
    s0=[(0,''),(.12,'Y=1.34 ch=-1 he=3 aL=8,6,6 aR=-8,-6,-6'),(c1,'X=-.01 Y=1.20 hi=-2 ch=-4 he=5 aL=12,24,16 aR=8,-14,-10')]
    s1=[(c1,'X=-.01 Y=1.20 hi=2 ch=2 he=-4 aL=-12,-10,-8 aR=8,6'),(.48,'X=-.05 Y=1.08 hi=-2 ch=-5 he=6 aL=6,8,10 aR=-4,-6,-6'),(.67,'X=-.06 Y=1.04 hi=-3 ch=-7 he=8 aL=10,12,14 aR=-7,-9,-9'),(c2,'X=-.02 Y=1.10 hi=0 ch=0 he=0 aL=-4,-2,0')]
    s2=[(c2,'X=-.02 Y=1.22 hi=5 sp=2 ch=6 he=-6 aL=-10,-8,-6 aR=-8,-6'),(.81,'X=-.12 Y=1.20 hi=-4 sp=-1 ch=-2 he=2 aL=-34,2,0 aR=10,4,2'),(HIT,'X=-.38 Y=1.18 hi=-12 sp=-4 ch=-7 he=8 aL=-74,6,2 aR=9,16,8'),(.96,'X=-.43 Y=1.15 hi=-15 sp=-5 ch=-9 he=11 aL=-80,8,6 aR=11,20,12'),(1.16,'X=-.37 Y=1.18 hi=-12 sp=-3 ch=-6 he=7 aL=-72,6,-2 aR=8,14,6'),(out,'X=-.04 Y=1.30 hi=1 ch=2 he=-2 aL=-62,34,8 aR=-10,-6')]
    s3=[(out,'X=-.03 Y=1.33 hi=-1 ch=-2 he=2 aL=16,10,6 aR=10,6'),(1.64,'Y=1.30 ch=.6 he=-1 aL=-4,-3,-3 aR=3'),(T,'')]
    gr=GR({'armL':[[0,1],[c2-.001,1],[c2,1.0],[HIT,.92],[.96,.90],[1.16,.92],[out-.001,.9],[out,1]]},crack('crP',(.40,.05),(.62,.7),(.75,1.)),show(('gBA1',.785,.97,.98),('gBA2',.80,.93,.96)))
    def ex(t,i):
        u=max(0.,min(1.,(t-.785)/.115));return {'@gBA1':(-.15+.04*u,-.12+.03*u),'@gBA2':(.16-.04*u,-.22+.05*u)}
    bd=bends(c=[(0,0),(c1,-6),(.66,-12),(c2,-4),(.90,10),(1.2,5),(1.46,-8),(1.68,3),(T,0)])
    return make(K,None,T,[(0,'B',VIS['B'],at('B',s0)),(c1,'BR',VIS['BR'],at('BR',s1)),(c2,'BA',VIS['BA'],at('BA',s2)),(out,'B',VIS['B'],at('B',s3))],ex,snap=.74,hit=HIT,grow=gr,bend=bd)
# ================= ② 솟구쳐 교차 할퀴기 =================
def atk2(v):
    T=2.0;c1=.28;c2=.76;out=1.48
    if v=='S':
        s0=[(0,''),(.13,'X=-.02 Y=1.27 hi=-5 sp=-4 ch=-7 he=5 aL=-16,-10,-6 aR=-6,-6,0'),(c1,'X=-.05 Y=1.37 hi=-3 sp=-3 ch=-4 nk=-1 he=0 aL=30,34,20 aR=-8,26,14')]
        s1=[(c1,'X=-.06 Y=1.36 hi=20 sp=6 ch=6 nk=0 he=-6 aR=10,70,30 aL=-10,70,30'),(.46,'X=-.20 Y=1.62 hi=28 sp=6 ch=8 nk=-4 he=-14 aR=104,-50,-20 aL=-6,20,-6'),(.66,'X=-.27 Y=1.70 hi=31 sp=7 ch=10 nk=-5 he=-17 aR=116,-46,-12 aL=-2,18,2'),(c2,'X=-.22 Y=1.70 hi=20 sp=2 ch=2 nk=-2 he=-8 aR=112,-38,-8 aL=26,10,-2'),
            (.81,'X=-.06 Y=1.46 hi=-2 sp=-3 ch=-6 nk=2 he=6 aR=48,-6,0 aL=36,12,4'),(HIT,'X=.09 Y=1.02 hi=-24 sp=-4 ch=-6 nk=4 he=14 aR=2,0,-2 aL=0,-2,-2'),(.95,'X=.12 Y=.93 hi=-29 sp=-5 ch=-8 nk=5 he=17 aR=-14,-12,-16 aL=-18,-14,-14'),(1.20,'X=.09 Y=.98 hi=-23 sp=-3 ch=-5 nk=4 he=12 aR=-9,-8,-2 aL=-11,-8,2'),(out,'X=.0 Y=1.14 hi=6 sp=3 ch=5 he=-3 aR=-100,-4,0 aL=-66,60,11')]
        s2=[(out,'X=.0 Y=1.21 hi=-17 sp=-8 ch=-12 nk=-2 he=-2 aL=33,10,5 aR=15,22,6'),(1.76,'X=-.03 Y=1.41 hi=2.5 sp=1 ch=3 he=-3 aL=6,4,6 aR=4,4,4'),(T,'')]
        gr=GR({'armL':[[0,1],[c1-.001,1],[c1,.80],[.46,1.05],[c2,1.05],[HIT,1.14],[.95,1.14],[1.2,1.04],[out-.001,.8],[out,1]],'armR':[[0,1],[c1-.001,1],[c1,.80],[.46,1.05],[c2,1.05],[HIT,1.16],[.95,1.16],[1.2,1.04],[out-.001,.8],[out,1]]},show(('gSX1',.79,.97),('gSX2',.80,.93)),crack('crS',(.12,.05),(.27,.8),(c1,.8)))
        def ex(t,i):
            u=max(0.,min(1.,(t-.79)/.11));o={'@gSX1':(-.10+.03*u,.20-.05*u),'@gSX2':(-.18+.05*u,.42-.12*u)}
            if .50<t<.75:o['armR']=1.2*S_(t*80);o['armL']=1.2*S_(t*80+1.3)
            return o
        bd=bends(c=[(0,0),(.14,5),(c1,-8),(.44,-22),(.66,-8),(c2,8),(HIT,34),(.96,20),(1.2,-12),(1.44,-16),(out,-15),(1.63,14),(1.82,-5),(T,0)])
        return make(K,None,T,[(0,'S',VIS['S'],at('S',s0)),(c1,'SX',VIS['SX'],at('SX',s1)),(out,'S',VIS['S'],at('S',s2))],ex,snap=.74,hit=HIT,grow=gr,bend=bd)
    if v=='F':
        s0=[(0,''),(.13,'Y=1.17 ch=-1 he=3 aR=10,8,6 aL=-10,-8,-6'),(c1,'Y=1.26 ch=1 he=-3 aR=-24,-20,-16 aL=24,20,16')]
        s1=[(c1,'Y=1.26 he=3 aR=34,10,4 aL=-34,-10,-4'),(.46,'Y=1.50 ch=2 he=-4 aR=-52,-12,-10 aL=52,12,10'),(.66,'Y=1.57 ch=3 he=-6 aR=-66,-18,-14 aL=66,18,14'),(c2,'Y=1.55 ch=1 he=-2 aR=-60,-10,-4 aL=60,10,4'),(HIT,'X=-.02 Y=.78 hi=-1 ch=-2 he=6 aR=92,8,6 aL=-88,-8,-6'),(.95,'X=-.02 Y=.71 hi=-1 ch=-3 he=8 aR=106,14,12 aL=-102,-14,-12'),(1.20,'X=-.02 Y=.77 ch=-2 he=5 aR=96,8,4 aL=-92,-8,-4'),(out,'Y=1.12 ch=0 he=0 aR=44,10,4 aL=-44,-10,-4')]
        s2=[(out,'Y=1.13 ch=-1 he=3 aR=16,12,8 aL=-16,-12,-8'),(1.76,'Y=1.31 ch=.6 he=-1 aR=-5,-4,-3 aL=5,4,3'),(T,'')]
        gr=GR({'chest':[[0,1],[c1-.001,1],[c1,.72],[.46,.80],[c2,.82],[HIT,1.02],[.95,1.05],[1.2,.98],[out-.001,.74],[out,1]]},{s:[[0,1],[c1-.001,1],[c1,.84],[.46,1.12],[c2,1.14],[HIT,1.18],[.95,1.20],[1.2,1.16],[out-.001,.95],[out,1]] for s in('armR','armL')},show(('gFA1',.79,.97,.90),('gFA2',.80,.93,.86)),crack('crF',(.12,.05),(.27,.8),(c1,.8)))
        def ex(t,i):
            u=max(0.,min(1.,(t-.79)/.11));k=smooth(min(1.,max(0.,(t-c1)/.17)))*(1-smooth(min(1.,max(0.,(t-c2)/.085))));return {'@gFA1':(-.07,.24-.06*u),'@gFA2':(.08,.46-.12*u),'@armL':(.17*k,.17*k),'@armR':(-.17*k,.17*k)}
        bd=bends(c0=[(0,0),(c1,-6),(.6,10),(.88,-22),(1.2,-7),(1.56,8),(T,0)],c1=[(0,0),(c1,-4),(.6,8),(.88,-14),(1.2,-5),(1.56,6),(T,0)],c2=[(0,0),(c1,-2),(.6,[1,2,-4,-18]),(c2,[-3,-6,-12,-34]),(.88,[-5,-9,-16,-42]),(1.2,[-2,-4,-6,-18]),(1.56,3),(T,0)],c3=[(0,0),(c1,4),(.6,-8),(.88,14),(1.2,5),(1.56,-6),(T,0)],c4=[(0,0),(c1,6),(.6,-10),(.88,22),(1.2,7),(1.56,-8),(T,0)])
        return make(K,None,T,[(0,'F',VIS['F'],at('F',s0)),(c1,'FX',VIS['FX'],at('FX',s1)),(out,'F',VIS['F'],at('F',s2))],ex,snap=.74,hit=HIT,grow=gr,bend=bd)
    s0=[(0,''),(.13,'Y=1.20 ch=1 he=-3 aL=-10,-8,-6 aR=10,8,6'),(c1,'Y=1.30 ch=-1 he=3 aL=26,20,14 aR=-26,-20,-14')]
    s1=[(c1,'Y=1.30 he=-3 aL=-30,-10,-6 aR=30,10,6'),(.46,'Y=1.54 ch=-1 he=4 aL=6,-4,-6 aR=-6,4,6'),(.66,'Y=1.61 ch=-2 he=6 aL=14,-8,-12 aR=-14,8,12'),(c2,'Y=1.60 ch=0 he=2 aL=20,0,0 aR=-20,0,0'),(.80,'X=-.12 Y=1.46 hi=-2 ch=-1 he=1 aL=-14,-6,-6 aR=14,6,6'),(HIT,'X=-.32 Y=1.13 hi=-7 sp=-2 ch=-3 he=2 aL=-86,34,16 aR=100,-48,-26'),(.95,'X=-.36 Y=1.05 hi=-9 sp=-3 ch=-4 he=3 aL=-103,46,26 aR=118,-66,-40'),(1.20,'X=-.31 Y=1.10 hi=-7 sp=-2 ch=-3 he=2 aL=-94,38,12 aR=108,-56,-24'),(out,'X=-.05 Y=1.26 ch=0 he=0 aL=-66,36,8 aR=66,-36,-8')]
    s2=[(out,'X=-.04 Y=1.24 ch=1 he=-2 aL=22,12,8 aR=-22,-12,-8'),(1.76,'Y=1.34 ch=-.6 he=1 aL=-5,-4,-3 aR=5,4,3'),(T,'')]
    gr=GR({s:[[0,1],[c1-.001,1],[c1,.80],[.46,1.04],[c2,1.06],[HIT,1.08],[.95,1.04],[1.2,1.0],[out-.001,.8],[out,1]] for s in('armR','armL')},show(('gBA1',.79,.97,.98),('gBA2',.80,.93,.96)),crack('crB',(.12,.05),(.27,.8),(c1,.8)))
    def ex(t,i):
        u=max(0.,min(1.,(t-.79)/.11));return {'@gBA1':(-.10+.03*u,.16-.04*u),'@gBA2':(.11-.03*u,.30-.08*u)}
    bd=bends(c0=[(0,0),(c1,-6),(.6,10),(.88,-22),(1.2,-8),(1.56,8),(T,0)],c1=[(0,0),(c1,-4),(.6,8),(.88,-16),(1.2,-6),(1.56,6),(T,0)],c3=[(0,0),(c1,4),(.6,-8),(.88,16),(1.2,6),(1.56,-6),(T,0)],c4=[(0,0),(c1,6),(.6,-10),(.88,22),(1.2,8),(1.56,-8),(T,0)])
    return make(K,None,T,[(0,'B',VIS['B'],at('B',s0)),(c1,'BX',VIS['BX'],at('BX',s1)),(out,'B',VIS['B'],at('B',s2))],ex,snap=.74,hit=HIT,grow=gr,bend=bd)
# ================= ③ 얼굴 벌리기 =================
def shards(v,O):
    """금에서 쏟아졌다가 되돌아 빨려 드는 깃 조각"""
    o0=np.array(O,float);J=np.array([0,1.6]);P=[]
    for i in range(NS):
        if v=='S':th=math.radians(-78+126*((i*7)%NS)/(NS-1)+8*(RN[i,1]-.5));r=.80+.75*RN[i,2]
        else:th=PI2*((i*7)%NS)/NS+.3*(RN[i,1]-.5);r=.75+.42*RN[i,2]
        P.append((th,r))
    def f(t):
        o={}
        for i,n in enumerate(SH):
            th,r=P[i];d=.05*RN[i,3];u=max(0.,min(1.,(t-REL+.02-d)/.30));w=1-(1-u)**3;q=max(0.,min(1.,(t-1.30-.12*RN[i,4])/.32));w=w*(1-q*q*(3-2*q));e=np.array([C_(th),S_(th)*(.82 if v=='S' else .92)]);s=o0+e*(.10+r*w)+np.array([0,-.10*max(0,t-1.05)*w]);a=math.degrees(th)+(34*(RN[i,1]-.5)*2+90*(RN[i,2]-.5)*max(0.,t-1.05))*min(1,w*1.4)+180*smooth(min(1.,max(0.,(q-.0)/.35)))*0
            o['@'+n]=(s[0]-J[0],s[1]-J[1]);o[n]=a
        return o
    g={n:[[0,.001],[REL-.021+.05*RN[i,3],.001],[REL+.03+.05*RN[i,3],.9],[1.12,1.],[1.42+.12*RN[i,4],.9],[1.60+.12*RN[i,4],.25],[1.63+.12*RN[i,4],.001]] for i,n in enumerate(SH)};return f,g
def cast(v):
    T=2.34;c1=.22;c2=.94;out=1.76
    if v=='S':
        fz,gz=shards('S',(.13,1.74))
        s0=[(0,''),(.10,'X=-.03 Y=1.40 hi=2 ch=4 he=-3 aL=14,14,8 aR=6,10,6'),(c1,'X=-.05 Y=1.27 hi=-6 sp=-5 ch=-8 nk=-3 he=-6 aL=40,60,30 aR=2,44,20')]
        s1=[(c1,'X=-.05 Y=1.25 hi=16 sp=6 ch=8 he=2 aR=-24,76,16 aL=-36,84,20'),(.36,'X=-.05 Y=1.14 hi=3 sp=0 ch=-2 nk=-3 he=-8 aR=-5,104,14 aL=-20,120,22'),(.70,'X=-.06 Y=1.05 hi=-4 sp=-4 ch=-7 nk=-5 he=-13 aR=-1,109,17 aL=-15,126,25'),(.86,'X=-.06 Y=1.03 hi=-6 sp=-5 ch=-9 nk=-6 he=-15 aR=1,111,18 aL=-13,128,26'),(c2,'X=-.04 Y=1.10 hi=0 sp=-2 ch=-4 nk=-3 he=-6 aR=-4,96,8 aL=-18,108,12')]
        s2=[(c2,'X=.0 Y=1.20 hi=-13 sp=-6 ch=-10 nk=-5 he=-16 aL=-34,20,14 aR=24,20,14'),(REL+.02,'X=.04 Y=1.40 hi=2 sp=2 ch=5 nk=-2 he=-12 aL=40,-40,10 aR=-34,-18,-12'),(1.12,'X=.03 Y=1.46 hi=4 sp=3 ch=7 nk=-2 he=-9 aL=50,-58,22 aR=-44,-24,-20'),(1.46,'X=.02 Y=1.43 hi=2 sp=2 ch=5 nk=-1 he=-6 aL=43,-48,6 aR=-36,-16,-8'),(out,'X=.0 Y=1.32 hi=-6 sp=-2 ch=-5 he=-5 aL=4,16,14 aR=-6,6,4')]
        s3=[(out,'X=.0 Y=1.33 hi=4 sp=2 ch=6 he=2 aL=18,16,10 aR=-6,4,4'),(2.04,'X=-.02 Y=1.395 hi=1 ch=1.5 he=-3 aL=-4,-3,-4 aR=2,2,2'),(T,'')]
        gr=GR({'armL':[[0,1],[c1-.001,1],[c1,.92],[c2-.001,1.0],[c2,.84],[REL+.04,1.10],[1.12,1.12],[out,1]],'armR':[[0,1],[c1-.001,1],[c1,.95],[c2-.001,1.05],[c2,.88],[REL+.04,1.08],[1.12,1.08],[out,1]]},gz,show(('gSW1',1.0,1.40),('gSW2',1.0,1.40)),crack('crS',(.06,.05),(.20,.7),(c1,.8),(out-.001,.8),(out+.001,.9),(1.98,.05),(2.0,.001)))
        def ex(t,i):
            o=fz(t);k=smooth(min(1.,max(0.,(t-1.0)/.14)))*(1-smooth(min(1.,max(0.,(t-1.20)/.20))));o['@gSW1']=(-.05-.30*k,.01);o['@gSW2']=(.05+.30*k,.03)
            if c1<=t<c2:o['foreL']=[0,0,38.];o['foreR']=[0,0,10.];j=min(1.,max(0.,(t-.34)/.3));o['head']=1.6*j*S_(t*74);o['armR']=.9*j*S_(t*74+.6);o['armL']=.9*j*S_(t*74+1.2);o['y']=.006*j*S_(t*91)
            return o
        bd=bends(c=[(0,0),(.12,5),(.36,10),(.80,22),(c2,14),(REL+.08,-12),(1.2,-3),(1.5,-2),(1.80,8),(2.08,-4),(T,0)],k=[(0,0),(.36,-6),(.86,-12),(REL+.06,12),(1.3,6),(1.8,-3),(T,0)])
        return make(K,None,T,[(0,'S',VIS['S'],at('S',s0)),(c1,'SX',VIS['SX'],at('SX',s1)),(c2,'SW',VIS['SW'],at('SW',s2)),(out,'S',VIS['S'],at('S',s3))],ex,snap=.90,hit=REL,grow=gr,bend=bd)
    if v=='F':
        fz,gz=shards('F',(.0,1.74))
        s0=[(0,''),(.10,'Y=1.30 he=-3 aR=-8,-6,-6 aL=8,6,6'),(c1,'Y=1.18 ch=1 he=5 aR=30,34,16 aL=-6,40,20')]
        s1=[(c1,'Y=1.18 he=4 aR=-60,-10,-6 aL=60,10,6'),(.36,'Y=1.07 ch=1 he=5 aR=-84,-8,-4 aL=84,8,4'),(.70,'Y=.98 ch=2 he=7 aR=-92,-12,-10 aL=92,12,10'),(.86,'Y=.96 ch=2 he=8 aR=-94,-13,-12 aL=94,13,12'),(c2,'Y=1.02 ch=1 he=4 aR=-84,-6,-2 aL=84,6,2'),(REL+.03,'Y=1.36 ch=0 he=-5 aR=-26,-6,-8 aL=30,6,8'),(1.14,'Y=1.42 ch=0 he=-7 aR=-14,-2,-14 aL=18,2,14'),(1.46,'Y=1.39 he=-4 aR=-16,-3,-6 aL=20,3,6'),(out,'Y=1.28 he=2 aR=10,6,0 aL=-10,-6,0')]
        s2=[(out,'Y=1.27 he=2 aR=-10,-8,-4 aL=10,8,4'),(2.04,'Y=1.265 he=-1 aR=3,2,2 aL=-3,-2,-2'),(T,'')]
        gr=GR({'chest':[[0,1],[c1-.001,1],[c1,.72],[.36,.78],[c2,.78],[REL+.04,1.02],[1.14,1.05],[1.46,1.0],[out-.001,.74],[out,1]]},{s:[[0,1],[c1-.001,1],[c1,.86],[.36,.90],[c2,.92],[REL+.04,1.04],[1.14,1.06],[1.46,1.02],[out-.001,1.0],[out,1]] for s in('armR','armL')},gz,show(('gFA1',1.0,1.40),('gFA2',1.0,1.40)),crack('crF',(.06,.05),(.20,.7),(c1,.8),(out-.001,.8),(out+.001,.9),(1.98,.05),(2.0,.001)));V=('FX','F')
    else:
        fz,gz=shards('B',(.02,1.60))
        s0=[(0,''),(.10,'Y=1.33 he=3 aL=8,6,6 aR=-8,-6,-6'),(c1,'Y=1.21 ch=-1 he=-5 aL=6,30,16 aR=10,-20,-12')]
        s1=[(c1,'Y=1.21 he=-4 aL=-10,-8,-6 aR=10,8,6'),(.36,'Y=1.11 ch=-1 he=-6 aL=6,10,10 aR=-6,-10,-10'),(.70,'Y=1.03 ch=-2 he=-8 aL=10,16,16 aR=-10,-16,-16'),(.86,'Y=1.01 ch=-2 he=-9 aL=11,18,18 aR=-11,-18,-18'),(c2,'Y=1.06 ch=-1 he=-4 aL=4,8,6 aR=-4,-8,-6')]
        s2=[(c2,'Y=1.16 he=8 aL=34,20,12 aR=24,12,8'),(REL+.03,'Y=1.38 he=-5 aL=-8,-6,-8 aR=-14,-8,-8'),(1.14,'Y=1.44 he=-7 aL=-14,-8,-14 aR=-20,-10,-14'),(1.46,'Y=1.41 he=-4 aL=-8,-4,-4 aR=-14,-6,-6'),(out,'Y=1.31 he=2 aL=-58,32,8 aR=-10,-6,-2')]
        s3=[(out,'Y=1.30 he=-2 aL=20,12,8 aR=-10,-6,-4'),(2.04,'Y=1.30 he=1 aL=-3,-2,-2 aR=3,2,2'),(T,'')]
        gr=GR({s:[[0,1],[c2-.001,1],[c2,.84],[REL+.04,1.06],[1.14,1.08],[1.46,1.03],[out-.001,.92],[out,1]] for s in('armR','armL')},gz,show(('gBA1',1.0,1.40),('gBA2',1.0,1.40)),crack('crP',(c1,.3),(.6,.8),(.93,1.05)),crack('crB',(.06,.05),(.20,.5),(c1,.6),(out-.001,.6),(out+.001,.9),(1.98,.05),(2.0,.001)));V=('BA','B')
    n=dict(F=('gFA1','gFA2'),B=('gBA1','gBA2'))[v]
    def ex(t,i):
        o=fz(t);k=smooth(min(1.,max(0.,(t-1.0)/.14)))*(1-smooth(min(1.,max(0.,(t-1.20)/.20))));o['@'+n[0]]=(-.05-.28*k,.01);o['@'+n[1]]=(.05+.28*k,.03)
        if .34<t<c2:j=min(1.,(t-.34)/.3);o['head']=1.6*j*S_(t*74);o['armR']=.9*j*S_(t*74+.6);o['armL']=.9*j*S_(t*74+1.2);o['y']=.006*j*S_(t*91)
        if v=='F' and c1<=t<out:h=smooth(min(1.,(t-c1)/.16))*(1-smooth(min(1.,max(0.,(t-c2)/.12))));q=smooth(min(1.,max(0.,(t-c2)/.12)))*(1-smooth(min(1.,max(0.,(t-1.46)/.26))));o['@armL']=(.125*h+.12*q,.10*h+.08*q);o['@armR']=(-.125*h-.12*q,.10*h+.08*q)
        return o
    S5=lambda q:dict(c0=[(t,-a*q) for t,a in W5],c1=[(t,-a*.8*q) for t,a in W5],c3=[(t,a*.8*q) for t,a in W5],c4=[(t,a*q) for t,a in W5]);W5=[(0,0),(.36,-6),(.86,-10),(REL+.08,19),(1.3,11),(1.8,-6),(T,0)]
    segs=[(0,'F',VIS['F'],at('F',s0)),(c1,'FX',VIS['FX'],at('FX',s1)),(out,'F',VIS['F'],at('F',s2))] if v=='F' else [(0,'B',VIS['B'],at('B',s0)),(c1,'BR',VIS['BR'],at('BR',s1)),(c2,'BA',VIS['BA'],at('BA',s2)),(out,'B',VIS['B'],at('B',s3))]
    bd=S5(.62 if v=='F' else 1.)
    if v=='F':bd['c1']=[(0,0),(.36,-4),(.86,-6),(1.0,2),(1.1,10),(1.3,7),(1.8,-3),(T,0)];bd['c2']=[(0,0),(.36,3),(.86,5),(1.0,[2,4,5,0]),(1.1,[6,10,12,10]),(1.3,[4,7,8,6]),(1.5,[2,4,4,2]),(1.8,2),(T,0)]
    return make(K,None,T,segs,ex,snap=.90,hit=REL,grow=gr,bend=bends(**bd))
# ================= 맞음 · 쓰러짐 =================
def hit(v):
    g=dict(S=1.,F=.7,B=-.7)[v];k=lambda x:round(x*g,2);hx,hy=HP[v];X_=lambda d:round(hx+d*g,3);Y_=lambda d:round(hy+LOW+d,3);cr=dict(S='crS',F='crF',B='crB')[v]
    s=[(0,''),(.05,f'X={X_(-.10)} Y={Y_(-.01)} hi={k(6)} sp={k(5)} ch={k(10)} nk={k(5)} he={k(14)} aL={k(-20)},{k(-13)},{k(-15)} aR={k(12)},{k(10)},{k(10)}'),(.16,f'X={X_(-.14)} Y={Y_(-.09)} hi={k(4)} sp={k(1)} ch={k(2)} nk={k(-2)} he={k(-9)} aL={k(12)},{k(11)},{k(14)} aR={k(-9)},{k(-8)},{k(-9)}'),(.34,f'X={X_(-.05)} Y={Y_(.02)} hi={k(-2)} ch={k(-3.5)} he={k(4)} aL={k(-5)},{k(-4)},{k(-4)} aR={k(3)}'),(.62,'')]
    return make(K,None,.62,[(0,v,VIS[v],at(v,s))],grow=crack(cr,*[(t_,z_*(.68 if v=='B' else 1.)) for t_,z_ in((.02,.3),(.05,1.15),(.20,.95),(.40,.35),(.52,.001))]),bend=bends(c=[(0,0),(.08,16*g),(.24,-14*g),(.44,6*g),(.62,0)]))
def death(v):
    T=2.9;c1=.46;c2=.98;g=dict(S=1.,F=.7,B=-.7)[v];k=lambda x:round(x*g,2);hx,hy=HP[v];X_=lambda d:round(hx+d*g,3);cr=dict(S='crS',F='crF',B='crB')[v]
    s0=[(0,''),(.07,f'X={X_(-.12)} Y={hy+LOW+.03} hi={k(8)} sp={k(6)} ch={k(12)} nk={k(6)} he={k(16)} aL={k(26)},{k(18)},{k(22)} aR={k(12)},{k(16)},{k(10)}'),(.26,f'X={X_(-.17)} Y={hy+LOW+.09} hi={k(7)} sp={k(5)} ch={k(10)} nk={k(5)} he={k(9)} aL={k(38)},{k(28)},{k(28)} aR={k(14)},{k(26)},{k(14)}'),(c1,f'X=-.09 Y=1.20 hi={k(-8)} sp={k(-8)} ch={k(-12)} nk={k(-5)} he={k(-9)} '+('aL=16,56,24 aR=-24,74,18' if v=='S' else f'aL={k(-16)},{k(22)},{k(10)} aR={k(-10)},{k(-8)},0'))]
    s1=[(c1,'X=-.10 Y=1.18 hi=8 sp=4 ch=8 nk=3 he=4 aL=-8,-6,-6 aR=6,4,4'),(.62,'X=-.12 Y=1.00 hi=0 sp=-2 ch=-3 nk=-2 he=-9 aL=6,8,10 aR=-4,-4,-4'),(.80,'X=-.09 Y=.93 hi=2 sp=0 ch=2 he=6 aL=-4,4,6 aR=2,2,2'),(c2,'X=-.08 Y=.72 hi=-16 sp=-9 ch=-13 nk=-6 he=-8 aL=-26,-24,-10 aR=-6,-4')]
    # 날아들던 그림 그대로 앞으로 고꾸라져, 뻗은 팔을 깔고 길게 엎어진다
    s2=[(c2,'X=-.06 Y=.76 hi=-9 sp=3 ch=4 nk=-2 he=-8 aL=4,8,8 aR=14,8,6'),(1.10,'X=-.09 Y=.60 hi=-28 sp=-3 ch=-4 nk=-4 he=-10 aL=28,8,6 aR=22,6,4'),(1.20,'X=-.12 Y=.31 hi=-55 sp=-6 ch=-6 nk=-4 he=2 aL=48,5,6 aR=34,10,8'),(1.31,'X=-.14 Y=.42 hi=-47 sp=-4 ch=-3 nk=-2 he=9 aL=40,-6,-8 aR=40,14,12'),(1.46,'X=-.15 Y=.295 hi=-57 sp=-7 ch=-7 nk=-5 he=-1 aL=52,4,4 aR=48,8,6'),(1.60,'X=-.15 Y=.31 hi=-56 sp=-6 ch=-6 nk=-4 he=2 aL=50,2,0 aR=47,9,8'),(1.95,'X=-.15 Y=.295 hi=-57 sp=-7 ch=-7 nk=-6 he=-4 aL=53,4,5 aR=51,10,8'),(T,'X=-.15 Y=.29 hi=-57 sp=-7 ch=-7 nk=-6 he=-5 aL=53,4,6 aR=52,10,8')]
    bd=bends(c=[(0,0),(.09,14*g),(.30,-8*g),(c1,-10),(.70,-24),(c2,-16),(1.10,-26),(1.22,[-11,-6,0,0]),(1.34,[-14,-8,-2,0]),(1.50,[-12,-8,-3,0]),(1.80,[-14,-8,-3,0]),(2.2,[-11,-7,-3,0]),(T,[-10,-7,-2,0])],k=[(0,0),(.09,12*g),(.30,-6),(c2,8),(1.18,16),(1.34,-6),(1.5,2),(T,0)],
        # 엎어지면 배 쪽 깃은 몸 밑에 깔려 뒤로 눕는다
        c4=[(0,0),(.09,14*g),(.30,-8*g),(c1,-10),(.70,-24),(c2,-16),(1.10,-26),(1.22,[-46,-10,0]),(1.34,[-35,-8,0]),(1.50,[-46,-10,0]),(T,[-46,-10,0])],c3=[(0,0),(.09,14*g),(.30,-8*g),(c1,-10),(.70,-24),(c2,-16),(1.10,-26),(1.22,[-18,-6,0]),(1.34,[-15,-5,1]),(1.50,[-18,-7,-2]),(T,[-18,-7,-2])],
        kD=[(0,0),(.09,12*g),(.30,-6),(c2,4),(1.22,[-48,-8]),(1.34,[-36,-6]),(1.5,[-48,-8]),(T,[-48,-8])])
    gr=GR(crack(cr,*[(t_,z_*(.64 if v=='B' else 1.)) for t_,z_ in((.02,.4),(.06,1.25),(.30,1.05),(c1,.8))]),crack('crR',(c1-.001,.001),(c1,.95),(.8,.8),(c2,.9)))
    return make(K,None,T,[(0,v,VIS[v],at(v,s0)),(c1,'SR',VIS['SR'],at('SR',s1)),(c2,'SA',VIS['SA'],at('SA',s2))],grow=gr,bend=bd)
def clips(K_,H):
    global K;K=K_;out={};meta={}
    for v in 'SFB':
        ig=crack(dict(S='crS',F='crF',B='crB')[v],(3.42,.05),(3.58,.62),(3.72,.45),(3.86,.66),(4.12,.30),(4.26,.001))
        for n,(T,f,m) in dict(idle=(TI,idle(v),dict(bend=swim(TI,2),grow=ig)),walk=(TW,walk(v),dict(speed=1.05,bend=swim(TW,1,1.55,-11. if v=='S' else 0.,v)))).items():
            c,x=make(K,None,T,[(0,v,VIS[v],f)],loop=True,fps=15 if n=='idle' else 30,**m);out[n+v]=c;meta[n+v]=x
        for n,g in dict(atk1=atk1,atk2=atk2,cast=cast,hit=hit,death=death).items():out[n+v],meta[n+v]=g(v)
    for x in meta.values():x['grow']={**HIDE,**x.get('grow',{})}
    return out,meta
