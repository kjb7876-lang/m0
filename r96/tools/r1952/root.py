"""첫 번째 나팔 — 원화 조각 인형(카드). 묶음: 1 S 떠 있기, 2 SA 내지르기, 3 SB 뿜기, 4 SC 들이마심(웅크림), 5 SL 들이마심(젖힘), 6 SD 주저앉음, 7 F 앞, 8 FA 앞 내지르기, 9 B 뒤, 10 BA 뒤 내지르기"""
import sys,os;sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),q) for q in ('','../r1593','../r1592','../r1590')]
import pcs as PCS,pickle,os,io,time      # card 보다 먼저: card 가 ../r1592 를 앞에 끼워 그쪽 pcs 를 집게 된다
from joints import V as JV,CH as CHAINS
import horn_mo as MO
from card import *
from paths952 import OUT,ART,SRC,HERE   # 별표로 불러온 쪽의 같은 이름을 이 보스 것으로
if os.environ.get('VS'):JV={v:j for v,j in JV.items() if v in os.environ['VS'].split(',')}      # 만드는 동안 몇 장만 지어 보기
t0=time.time();D=PCS.allp(list(JV));D['body_SL']['im'][:,178:,3]=0;_q=D['bB_BA']['im'][...,3];_,_L=cv2.connectedComponents((_q>8).astype(np.uint8));_q[_L==_L[206,181]]=0 if _L[206,181] else _q[_L==0];import bellb
def vest(n,x0,x1,yc,ys,seed=4,dk=.50):
    """앞가슴: 나팔을 들어 올리면 드러나는 메운 속. 판자처럼 보이던 둥근 판을 그늘진 찢어진 속옷 자락으로 바꾸고, 치마와의 틈을 자락으로 덮는다"""
    p=D[n];im=p['im'];h,w=im.shape[:2];src=im.copy();rn=np.random.default_rng(seed);x=np.arange(w);u=np.clip((x-(x0+x1)/2)/((x1-x0)/2),-1,1);cap=yc-(yc-ys)*u*u
    k=[0.]
    while k[-1]<w+20:k.append(k[-1]+rn.uniform(9,15))
    v=np.where(np.arange(len(k))%2==0,rn.uniform(9,15,len(k)),rn.uniform(24,50,len(k)));bot=cap+np.interp(x,k,v);Y=np.arange(h)[:,None]
    q=np.arange(0,h+30,13.);L=x0+7+np.interp(np.arange(h),q,rn.uniform(-3,7,len(q)));R=x1-7-np.interp(np.arange(h),q,rn.uniform(-3,7,len(q)))
    d=np.minimum(np.minimum(bot[None]-Y,x[None]-L[:,None]),R[:,None]-x[None]);m=np.clip(d+.5,0,1)
    yy=np.minimum(Y,(cap-9)[None]).astype(int).clip(0,h-1);c=src[yy,x[None],:3];g=(dk+.30*np.clip((Y-60)/(yc-40.),0,1))*(1-.5*np.clip(1-d/4.,0,1));old=(Y<cap[None]+1)&(x[None]>x0-6)&(x[None]<x1+6)
    A=src[...,3]*(1-old);o=c*g[...,None]*m[...,None]+src[...,:3]*(1-m[...,None])      # 자락 밑에 그늘
    sh=np.clip(1-np.abs(d+5)/7.,0,1)*(d<0)*(Y>cap[None]-30);o=o*(1-.45*sh[...,None]);im[...,:3]=o;im[...,3]=np.maximum(m*255*(src[yy,x[None],3]>40),A)
def hush(n,x0,x1,y0,y1,dx,P0_,P1_):
    """다른 조각에서 묻어온 손가락 끝을 같은 천의 결(dx 만큼 옆)로 덮고, 천 위로 비어진 자리(P0_-P1_ 선 위)는 자른다"""
    im=D[n]['im'];r=im[y0:y1,x0:x1,:3];t=im[y0:y1,x0+dx:x1+dx,:3].copy();ta=im[y0:y1,x0+dx:x1+dx,3:]>200;f=np.clip(np.minimum(np.arange(x1-x0),np.arange(x1-x0)[::-1])/8.,0,1)[None,:,None]*np.clip((y1-y0-np.arange(y1-y0))/8.,0,1)[:,None,None];im[y0:y1,x0:x1,:3]=np.where(ta,r*(1-f)+t*f,r*(1-f)+np.array([30.,29,31])*f)
    x=np.arange(im.shape[1]);k=np.interp(x,[P0_[0],P1_[0]],[P0_[1],P1_[1]],left=-9,right=-9)+2.5*np.sin(x*.9)+2*np.sin(x*.37);im[...,3]*=np.clip(np.arange(im.shape[0])[:,None]-k[None]+.5,0,1)
for a_ in (('kC_F',20,266,236,200),('kC_FA',13,263,284,268)):
    if a_[0] in D:vest(*a_)
for a_ in (('bB_FA',160,252,0,82,84,(150,66),(240,14)),('rB_FA',114,186,0,62,-72,(108,30),(186,36))):
    if a_[0] in D:hush(*a_)
def collar(n,cut,seed=5):
    """치마 윗단: 곧은 금 대신 등판 위로 들쭉날쭉하게 올라붙는다"""
    p=D[n];im=p['im'];h,w=im.shape[:2];rn=np.random.default_rng(seed);k=np.arange(0,w+9,7.);v=np.where(np.arange(len(k))%2==0,rn.uniform(-15,-6,len(k)),rn.uniform(3,10,len(k)));x=np.arange(w);c=cut-p['y0']+np.interp(x,k,v);d=np.arange(h)[:,None]-c[None];im[...,3]*=np.clip(d+.5,0,1);im[...,:3]*=(1-.45*np.clip(1-d/4.,0,1)*(d>0))[...,None]
for n,c in (('kC_B',400),('kC_BA',392)):
    if n in D:collar(n,c)
if 'kC_B' in D:_x=np.arange(D['kC_B']['im'].shape[1]);D['kC_B']['im'][:212,:,3]*=np.clip(_x-80.,0,1)[None]      # 왼쪽 겹친 천 위로 비어지던 안감
for n,c in (('body_B',424),('body_BA',418)):      # 등판 안감은 그 바로 아래에서 끝난다(더 내려오면 겹친 천 사이로 비어져 나온다)
    if n in D:_y=np.arange(D[n]['im'].shape[0])[:,None]+D[n]['y0'];D[n]['im'][...,3]*=np.clip(c-_y+.5,0,1)
def trim(p,r=3,mx=1500):
    """천 끝에서 실처럼 가늘어진 데와 그 끝에 달린 작은 점을 자른다: 게임 크기에서는 가는 목이 안 보여 떠 있는 점이 된다"""
    A=p['im'][...,3];m=(A>110).astype(np.uint8);E=lambda q:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*q+1,)*2);o=cv2.morphologyEx(np.pad(m,12),cv2.MORPH_OPEN,E(r))[12:-12,12:-12];k=cv2.dilate(o,E(r+1))&m;n,L,Z,_=cv2.connectedComponentsWithStats(k,connectivity=8)
    if n<2:return 0
    ok=np.zeros(n,bool);ok[1:]=Z[1:,4]>=mx;ok[1+int(np.argmax(Z[1:,4]))]=True;q=cv2.dilate(ok[L].astype(np.uint8),E(2));c=int(m.sum()-(m&q).sum());A[q==0]=0;return c
def rag(n,P0_,P1_,seed=6):
    """바람에 밀리면 드러나는 뒤 안감의 둥근 가장자리를 P0_-P1_ 선에서 끊어 찢어진 천 끝으로 만든다(선의 오른쪽 아래를 버린다)"""
    im=D[n]['im'];h,w=im.shape[:2];a,b=np.array(P0_,float),np.array(P1_,float);L=np.hypot(*(b-a));u=(b-a)/L;m=np.array([-u[1],u[0]]);Y,X=np.mgrid[:h,:w].astype(np.float32);s_=(X-a[0])*u[0]+(Y-a[1])*u[1];d=(X-a[0])*m[0]+(Y-a[1])*m[1];rn=np.random.default_rng(seed);k=[-40.]
    while k[-1]<L+60:k.append(k[-1]+rn.uniform(9,17))
    v=np.where(np.arange(len(k))%2==0,rn.uniform(-6,8,len(k)),rn.uniform(16,40,len(k)));e=d+np.interp(s_,k,v);im[...,3]*=np.clip(e+.5,0,1);im[...,:3]*=(1-.4*np.clip(1-e/5.,0,1)*(e>0))[...,None]
if 'kB_SB' in D:rag('kB_SB',(446,40),(262,262))
BD={n:trim(D[n]) for n in D if n.split('_')[0] not in('wpn','pipe','handR','handL','foreR','foreL','armR','armL','head')};print('천 끝 다듬기(점)',{n:k for n,k in BD.items() if k>60})
if 'wpn_B' in D and 'wpn_S' in D:bellb.outer(D)      # 뒤에서 본 나팔 겉면
print('조각',len(D),round(time.time()-t0,1),'초')
VW={v:View(j['PX'],j['cx'],j['gy']) for v,j in JV.items()};J=JV['S']
at=Atlas(2048,2048,3);C=Card(VW,at);B=C.bone;R=C.R
ALLV=('S','SA','SB','SC','SL','SD','F','FA','B','BA');SLOT={v:i+1 for i,v in enumerate(ALLV)}
# ================= 뼈대 =================
R.add('root',np.zeros(3),np.array([0,.2,0.]));C.pt['S']['root']=(np.zeros(2),np.array([0,.2]))
def body(j):
    o=dict(hips=(j['hip'],j['waist']),spine=(j['waist'],j['belly']),chest=(j['belly'],j['chest']),neck=(j['chest'],j['neck']),head=(j['neck'],j['top']),wpn=j['wpn'],pipe=j['pipe'])
    for s in 'RL':o['arm'+s]=(j['sh'+s],j['el'+s]);o['fore'+s]=(j['el'+s],j['wr'+s]);o['hand'+s]=(j['wr'+s],j['tp'+s])
    h=np.array(j['hip'],float);d=h-np.array(j['waist'],float);d/=np.linalg.norm(d);o['sk']=(tuple(h),tuple(h+d*70*j['PX']/450));return o
b0=body(J);PAR=dict(hips='root',spine='hips',chest='spine',neck='chest',head='neck',wpn='chest',pipe='chest',armR='chest',foreR='armR',handR='foreR',armL='chest',foreL='armL',handL='foreL',sk='hips')
for n,p in PAR.items():B(n,*b0[n],p)
CPAR=dict(cA='chest',hT='head',cB='spine');CSEG=dict(cA=2,hT=2,cL=2,cU=2)
for n in CHAINS:C.chain(n,J[n],CPAR.get(n,'sk'),seg=CSEG.get(n,3))
for v,j in JV.items():
    if v=='S':continue
    C.pt[v]['root']=(np.zeros(2),np.array([0,.2]));o=body(j);o.update({n:j[n] for n in CHAINS});C.paint(v,**o)
# ================= 그림 =================
SC=dict(S=.80,SA=.72,SB=.66,SC=.66,SL=.66,SD=.70,F=.68,FA=.58,B=.80,BA=.75)
def scale(n):
    p,v=n.rsplit('_',1);return SC.get(v,.8)*(.42 if p=='body' and v!='S' else .55 if p in('body','kB') else .92 if p=='wpn' and v=='S' else .8 if p=='wpn' else 1.15 if p in('head','handR','handL') else 1.)
def lift(im,g=.86,top=1.5):
    """게임의 어두운 빛에서 2D 그림과 같은 밝기로 읽히게 중간 어둠을 조금 들어 올린다(먹선과 밝은 곳은 그대로)"""
    c=im[...,:3].astype(np.float32)/255;L=np.maximum(c@np.array([.30,.59,.11],np.float32),1e-3);k=np.minimum(L**(g-1),top);k=1+(k-1)*np.clip((L-.04)/.08,0,1);c=c*k[...,None];o=im.copy();o[...,:3]=np.clip(c*255+.5,0,255).astype(im.dtype);return o
def scrap(n,a,b,w,L=110,seed=0):
    """떨어지는 누더기 조각: 원화 천의 a→b 띠를 세로로 펴고 가장자리를 찢어진 결로 자른다"""
    p=D[n];a=np.array(a,float)-[p['x0'],p['y0']];b=np.array(b,float)-[p['x0'],p['y0']];d=b-a;l=np.linalg.norm(d);d/=l;e=np.array([-d[1],d[0]]);W_=int(round(w*2*L/l));y,x=np.mgrid[0:L,0:W_].astype(np.float32);Q=a+d*((y+.5)/L*l)[...,None]+e*((x+.5-W_/2)*l/L)[...,None]
    c=cv2.remap(p['im'].astype(np.float32),Q[...,0].astype(np.float32),Q[...,1].astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);rn=np.random.default_rng(seed);v=(y+.5)/L;u=(x+.5)/W_*2-1
    tear=lambda k,m:np.interp(v,np.linspace(0,1,k),rn.uniform(-m,m,k));bs=np.interp(v,[0,.10,.35,.70,.90,1.],[.45,.86,.92,.70,.38,.03]);r=np.minimum((bs+tear(9,.10)+tear(23,.05)-u),(bs+tear(8,.12)+tear(21,.05)+u))*W_*.5;top=(y-np.interp(u,np.linspace(-1,1,7),rn.uniform(2,11,7)))
    m=np.clip(np.minimum(r,top)+.5,0,1)*np.clip(c[...,3]/255*1.6-.3,0,1);k=1-.55*np.clip(1-np.minimum(r,top)/2.6,0,1)[...,None];return np.clip(c[...,:3]*k,0,255),m
FE=dict(fe0=(*scrap('bB_S',(292,452),(243,566),26,seed=3),.17),fe1=(*scrap('bC_S',(305,640),(205,703),15,seed=5),.19),fe2=(*scrap('bC_S',(172,640),(112,735),20,seed=8),.15))
for n,(c,m,h) in FE.items():at.put(n,c.astype(np.uint8),m)
C.put(D,scale);at.pack();assert at.used+4<=2048,at.used;H_=int(math.ceil((at.used+4)/64)*64);at.im=at.im[:H_];at.H=H_;at.im=lift(at.im);print('atlas',at.W,at.H)
# ---- 빌려 쓰는 조각의 자: 앞을 보는 나팔(F)은 옆에서 본 나팔 지름에 맞춰 키우고, 앞으로 내지를 때는 더 키운다
def alias(k,PX,v,**p):j=JV[v];VW[k]=View(PX,j['cx'],j['gy']);C.pt[k]={'root':(np.zeros(2),np.array([0,.2]))};C.paint(k,**p)
FW_=((444,352),(444,197));FH=dict(handR=((282,415),(335,468)),handL=((606,415),(553,468)))
if 'F' in JV:alias('F1',410,'F',wpn=FW_,**FH);alias('F2',330,'F',wpn=FW_,**FH)
if 'B' in JV:alias('B1',300,'B',wpn=JV['B']['wpn'])
alias('aL',450,'S',armL=((371,422),(505,458)))
MI=lambda p:(2*JV['S']['cx']-p[0],p[1])
for k_,f_ in (('Su',lambda p:p),('Sm',MI)):alias(k_,450,'S',**{b+s:(f_(J[x+'R']),f_(J[y+'R'])) for s in 'RL' for b,x,y in (('arm','sh','el'),('fore','el','wr'),('hand','wr','tp'))})      # S 의 가까운 팔을 그대로 / 뒤집어 앞·뒷모습의 두 팔로
def arm(v,s,z,hand=0):
    """앞·뒷모습의 팔 하나: 그림 왼쪽 팔은 S 의 팔 그대로, 오른쪽 팔은 뒤집어 쓴다"""
    m=(s=='L')==(v[0]=='F')
    for i,n in enumerate(('arm','fore','hand')[:3 if hand else 2]):
        q=D[n+'R_S'];P(n+s,v,z+i*.006,{n+s:1.},src=(n+'R_S','Sm' if m else 'Su'),**(dict(flip=True,off=(2*JV['S']['cx']-2*q['x0']-q['im'].shape[1],0)) if m else {}),gs=26)
def P(n,v,z,W,src=None,**k):
    """조각 n 을 묶음 v 에. src='S' 면 S 의 같은 조각, src=('조각_원화','자') 면 그 조각을 그 자로"""
    q,sv=(src if isinstance(src,tuple) else (f'{n}_{src or v}',src or v))
    if q not in D:return
    if sv!=v and isinstance(W,dict) and len(W)==1:
        b=next(iter(W));L=np.array([0,z*math.tan(EL)]);d=R2(C.mat(sv,b)[0]-C.mat(v,b)[0])@L-L;w=VW[sv];o=k.get('off',(0,0));k['off']=(o[0]+d[0]*w.PX,o[1]-d[1]*w.PY)
    if isinstance(W,dict) and len(W)==1:C.zl.setdefault(v,{})[next(iter(W))]=z      # 뼈마다 겹의 깊이(boss_mo 의 comp 가 쓴다)
    C.plate(q,sv,SLOT[v],z,W,**{**dict(gs=30*VW[sv].PX/450+2,name=f'{n}_{v}'),**k})
cl=dict(rel=4,p=3,eps=14,fz=.03);pc=C.pc;C.zl={}
Z0=dict(foreL=-.21,armL=-.22,kB=-.17,kM=-.13,bC=-.09,body=-.05,kR=-.035,kL=-.02,bB=.0,kC=.025,bA=.045,cowl=.085,pipe=.10,head=.13,wpn=.19,handL=.25,armR=.27,foreR=.285,handR=.30)
def suit(v,Z={},src={},skip=()):
    """옆모습: 나팔과 두 팔은 어느 원화에서나 S 의 것"""
    Z={**Z0,**Z};src={**({n:'S' for n in ('wpn','armR','foreR','handR','handL','foreL')} if v!='S' else {}),**src}
    def Q(n,W,**k):
        if n not in skip:P(n,v,Z[n],W,src=src.get(n),**k)
    Q('armL',{'armL':1.},tint=.78);Q('foreL',{'foreL':1.})
    Q('kB',['sk']+pc['cT']+pc['cU'],**cl);Q('kM',['sk']+pc['cK']+pc['cR'][1:],**cl);Q('bC',['hips','sk']+pc['cC'],**cl);Q('body',['chest','spine','hips'],rel=6,p=3,eps=20,fz=.03)
    Q('kR',['hips','sk']+(pc['cR'] if v!='SA' else []),**cl);Q('kL',['hips','sk']+pc['cL'],**cl);Q('bB',['spine','hips']+pc['cB'],**cl);Q('kC',['spine','hips','sk']+pc['cM'],**cl);Q('bA',['chest']+pc['cA'],**cl)
    Q('cowl',['chest','neck'],rel=3,p=3,eps=12,fz=.02);Q('pipe',{'pipe':1.},gs=22);Q('head',['neck','head']+pc['hT'],rel=3,p=3,eps=10,fz=.02,rad=dict(head=1.6));Q('wpn',{'wpn':1.},gs=44)
    Q('armR',{'armR':1.},fz=.02);Q('foreR',{'foreR':1.},fz=.02);Q('handR',{'handR':1.},gs=16);Q('handL',{'handL':1.},gs=14)
AL={'armL':('foreR_S','aL')}
suit('S',src=AL)
for v in ('SA','SB','SC','SL','SD'):
    if v in JV:suit(v,src={**AL,**({'pipe':'S'} if v=='SA' else {})})
def front(v):
    Z=dict(kB=-.17,bC=-.13,rB=-.12,bB=-.10,kC=-.064,rA=-.076,bA=-.071,pipe=-.057,head=.0,wpn=.16,handR=.24,handL=.24);Q=lambda n,W,**k:P(n,v,Z[n],W,**k)
    Q('kB',['hips','sk']+pc['cT']+pc['cU'],**cl);Q('bC',['hips','sk']+pc['cC'],**cl);Q('rB',['hips','sk']+pc['cK'],**cl);Q('bB',['spine','hips']+pc['cR'],**cl);Q('kC',['chest','spine','hips','sk']+pc['cM']+pc['cL'],**{**cl,'fz':.10});Q('rA',['chest','spine']+pc['cB'],**cl);Q('bA',['chest']+pc['cA'],**cl)
    Q('pipe',['chest'],gs=26);Q('head',['chest','neck','head']+pc['hT'],rel=3,p=3,eps=10,fz=.13,rad=dict(head=1.6))      # 원화의 어깨 갑 조각은 쓰지 않는다: S 의 팔에 어깨 갑이 온전히 달려 있다
    for s in 'RL':arm(v,s,-.050)
    Q('wpn',{'wpn':1.},src=('wpn_F','F1' if v=='F' else 'F2'),gs=30,kh=0.)
    for h in ('handR','handL'):Q(h,{h:1.},src=(f'{h}_F','F1' if v=='F' else 'F2'),gs=16)
def back(v):
    Z=dict(wpn=-.20,kB=-.12,bC=-.09,rB=-.08,bB=-.05,rA=-.03,bA=-.03,kC=.040,body=.03,head=.09,pipe=.12);Q=lambda n,W,**k:P(n,v,Z[n],W,**k)
    for s in 'RL':arm(v,s,-.165,1)
    Q('wpn',{'wpn':1.},src=('wpn_B','B1'),gs=26,kh=0.);Q('kB',['hips','sk']+pc['cT']+pc['cU'],**cl);Q('bC',['hips','sk']+pc['cC'],**cl);Q('rB',['hips','sk']+pc['cK'],**cl);Q('bB',['spine','hips']+pc['cB']+pc['cL'],**cl);Q('rA',['chest','spine']+pc['cR'],**cl);Q('bA',['chest']+pc['cA'],**cl)
    Q('kC',['spine','hips','sk']+pc['cM'],**{**cl,'fz':.10});Q('body',['chest','spine','hips'],rel=6,p=3,eps=20,fz=.10);Q('head',['chest','neck','head']+(pc['hT'] if v=='B' else []),rel=3,p=3,eps=10,rad=dict(head=1.6));Q('pipe',['chest','neck'],gs=22)
for v in ('F','FA'):
    if v in JV:front(v)
for v in ('B','BA'):
    if v in JV:back(v)
print('꼭짓점',C.M.n,'면',sum(len(f) for f in C.M.F),'뼈',len(R.order),round(time.time()-t0,1),'초')
# ================= 동작·정보·저장 =================
import horn_mo as MO,json
if __name__=='__main__':
    P9,N,U,T,W,F=C.M.arrays();SL=np.concatenate(C.M.slot);r4=lambda a:[round(float(x),4) for x in a]
    for ti in C.M.TI:ti[:,:3]=np.clip(ti[:,:3]*.72,0,1)
    C.M.SET=SL;GW=np.zeros(len(P9));C.M.GLOW=GW;json.dump(C.M.tag,open(OUT+'/tags.json','w'));K=MO.TK(C);clips,meta=MO.all_clips(K);print('동작',len(clips),round(time.time()-t0,1),'초')
    rag=dict(w=8.,c=3.8,g=0,wind=.9,gm=.25,max=20,up=.75,taper=.93,fl=.015)      # 누더기: 느리고 무겁게 끌리는 긴 자락
    CP=dict(cA={**rag,'max':16,'w':9.},cB=rag,cC={**rag,'max':24,'wind':1.1},cL={**rag,'max':10,'wind':.4},cM={**rag,'max':11,'wind':.45,'w':9.},cR={**rag,'max':18},cK={**rag,'max':11,'wind':.5},cT={**rag,'max':20,'w':7.4},cU={**rag,'max':18},hT={**rag,'max':22,'wind':1.2,'w':8.6})
    CC=[dict(b=C.pc[n],**CP[n]) for n in CHAINS];RS={v:C.rests(v,CC) for v in MO.VIS if v in C.pt}
    X=dict(clips=meta,chains=CC,tails={n:r4(R.T[n]-R.J[n]) for c in CC for n in c['b']},rings=[],cols=[],
        kick={n:[0,s,0,w,z] for n,s,w,z in (('spine',.16,13,.34),('chest',.22,14,.32),('neck',-.14,15,.28),('head',-.30,16,.26),('wpn',.20,10,.24),('pipe',.16,11,.24))},
        card=dict(rest=RS,keep='^(hips|wpn|arm|fore|hand)',aim=.42,wind=dict(idle=.7,walk=1.3,death=.15,burst=2.)),paint=dict(puppet=1,card=1),hover=dict(r=.40,a=.36,y=1.67),feathers=[[*r4([*at.uv(n,0.,0.),*at.uv(n,1.,1.)]),round(m.shape[1]/m.shape[0],3),round(h/.52,3)] for n,(c,m,h) in FE.items()])
    tip=['cA1','cB2','cC2','cT2'];X['shed']=dict(atk1=[[.87,4,['cB1','cC1'],-1,.8,[0,1,2]]],atk2=[[.87,7,['cM2','cT1','cB1'],0,1.1,[0,1,2]]],cast=[[1.0,9,['cA1','cB2','cC2'],-1,1.3,[0,1,2]]],hit=[[.03,4,['chest','cA0','cB0'],-1,.9,[0,1,2]]],death=[[.05,4,['chest','cB1'],-1,.8,[0,1,2]],[.82,8,tip,0,1.,[1,2]],[2.0,6,['cA0','cM1','cR1'],0,.7,[0,1,2]]])
    X['reach']={n:r4(R.T[n]-R.J[n]) for n in ['wpn','handR','handL']}
    b=io.BytesIO();Image.fromarray(at.im).save(b,'PNG',compress_level=1);Image.fromarray(at.im).save(OUT+'/atlas.png',compress_level=1);pickle.dump(R,open(OUT+'/rig.pkl','wb'))
    os.makedirs(OUT+'/out',exist_ok=True);print(glb(OUT+'/out/root.glb',R,C.M,b.getvalue(),clips,X),round(time.time()-t0,1),'초')
