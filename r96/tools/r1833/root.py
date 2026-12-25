"""대수문장 05 — 원화 조각 인형(카드). 묶음: 1 S 콘셉트, 2 SR 웅크림, 3 SA 덮침, 4 F, 5 FR 집게, 6 FA 내리꽂음, 7 B, 8 BA 뻗음, 9 등 뒤에서 솟는 큰 뿌리 손, 10 몸 앞으로 나온 왼 갈고리, 11~14 켜진 수정, 15 제자리의 왼 갈고리. 꺼진 수정은 늘 몸 묶음에 있고 켜진 수정이 그 위를 덮는다."""
from paths33 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9,*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')]]
from card import *
import pcs as PCS,pickle,os,io,time,json
from joints import V as JV,CH2
import boss_mo as MO
t0=time.time();VS=PCS.VS;D=PCS.allp();print('조각',len(D),round(time.time()-t0,1),'초')
class View9(View):
    def __init__(s,PX,PY,cx,gy):super().__init__(PX,cx,gy);s.PY=PY
KZ=.10      # 볼록함은 빛에만 쓰고 실제 두께는 층 간격보다 얇게
class Thin(Card):
    def plate(s,n,v,slot,z,W,**k):
        i=len(s.M.P);super().plate(n,v,slot,z,W,**k)
        if len(s.M.P)==i:return
        P3=s.M.P[-1];w=s.M.W[-len(P3):];h=P3[:,2]-z;d=h*(1-KZ);m={b:s.mat(v,b) for b in {x for y in w for x in y}};L=np.array([0.,math.tan(EL)])
        for i,x in enumerate(w):
            A=np.zeros((2,2))
            for b,k_ in x.items():A+=k_*R2(m[b][0])
            P3[i,:2]-=np.linalg.solve(A,L*d[i])
        P3[:,2]-=d
VW={v:View9(j['PX'],j['PY'],j['cx'],j['gy']) for v,j in JV.items()};J=JV['S'];at=Atlas(2048,2048,3);C=Thin(VW,at);B=C.bone;R=C.R;SLOT=MO.NO
# ================= 뼈대 =================
R.add('root',np.zeros(3),np.array([0,.2,0.]));C.pt['S']['root']=(np.zeros(2),np.array([0,.2]))
PAR=dict(hips='root',chest='hips',head='chest',base='hips',bL='base',bR='base',hkL1='hips',hkL2='hkL1',hkR1='hips',hkR2='hkR1',hdL='chest',hdR='chest',**{f'st{i}':'chest' for i in(1,2,3,4)},**{f'cr{i}':f'st{i}' for i in(1,2,3,4)})
for n,p in PAR.items():B(n,*J[n],p)
sh=VW['SA'](JV['SA']['gr0'][0]);o9=VW['S']((600,520))-sh;p9='chest'      # 큰 뿌리 손: 그려진 원화(SA)의 모양 그대로 쉬는 자리에 둔다
for n in MO.GRS:a,b=(VW['SA'](q)+o9 for q in JV['SA'][n]);B(n,a,b,p9,m=1);p9=n
SEG={n:2 for n in CH2};CP=dict(tl='hips',tr='hips',ts='hips',cA='chest',cB='chest',cF='chest',cC='hips',cE='hips',cG='hips');JS=dict(J,tr=[(700,640),(760,680),(800,720)],ts=[(300,600),(240,640),(200,690)])
for n in CH2:C.chain(n,JS[n],CP[n],seg=2)
SHR=dict(SR=((415,585),(370,480)),F=((520,540),(520,440)),FR=((570,560),(570,460)),B=((560,540),(560,440)),S=None)
for v,j in JV.items():
    if v=='S':
        for n in('tr','ts'):
            for b in C.pc[n]:C.pt['S'].pop(b,None)
        continue
    C.pt[v]['root']=(np.zeros(2),np.array([0,.2]));o={n:j[n] for n in [*PAR,*MO.GRS,*CH2] if n in j}
    if 'gr0' not in o:o['gr0']=SHR[v]
    C.paint(v,**o)
# ================= 그림 =================
SC=dict(S=.80,SR=.64,SA=.66,F=.70,FR=.64,FA=.62,B=.68,BA=.60)
def scale(n):
    p,v=n.rsplit('_',1);return SC[v]*(1.12 if p[:4]=='head' else 1.2 if p[:2]=='cr' else .72 if p=='skB' else .92 if p=='base' else 1.)
def tune(im,g=1.,s=1.,w=(1,1,1)):
    c=im[...,:3].astype(np.float32);L=(c@np.array([.30,.59,.11],np.float32))[...,None];o=im.copy();o[...,:3]=np.clip((L+(c-L)*s)*g*np.array(w,np.float32),0,255).astype(im.dtype);return o
# 층마다 밝기를 달리해 한 덩이 보라로 뭉치지 않게: 뿔·균열·갈고리는 밝고 뼈빛, 갈기 속은 어둡고 차게
LAY=dict(head=(1.20,.95,(1.01,1.0,.99)),torso=(1.16,1.18,(1.,1.,1.04)),skB=(.82,.98,(1.0,.96,1.05)),base=(.98,.9,(1.04,1.,.96)),col=(.92,1.,(1,1,1)),mA=(1.06,1.,(1,1,1)),mB=(.98,1.,(1,1,1)),mC=(.94,1.05,(1,1,1)),mE=(.90,1.,(1,1,1)),mG=(.88,1.,(1,1,1)),mF=(.90,1.,(1,1,1)),mD=(.92,1.,(1,1,1)),t1=(.96,.9,(1.02,1,.98)),t2=(.96,.9,(1.02,1,.98)),t3=(.96,.9,(1.02,1,.98)),hkL=(1.14,.88,(1.05,1.,.95)),hkR=(1.18,.88,(1.05,1.,.95)),gr=(1.16,.90,(1.05,1.,.95)),hdL=(1.22,.86,(1.05,1.,.95)),hdR=(1.14,.86,(1.05,1.,.95)),st1=(1.04,.9,(1.03,1,.97)),st2=(1.04,.9,(1.03,1,.97)),st3=(1.04,.9,(1.03,1,.97)),st4=(1.04,.9,(1.03,1,.97)))
for i in(1,2,3):
    q=D[f'cr{i}_S'];D[f'crL{i}_S']={**q,'im':tune(q["im"],1.14,1.95,(.94,.84,1.20))};D[f'cr{i}_S']={**q,'im':tune(q['im'],.58,.70)}
def bare(p,L0=46.,fat=True):
    """밖에서 이어진 어두운 자투리만 걷는다: 밝은 뿌리 살은 그대로"""
    im=p['im'].astype(np.float32);a=im[...,3]>120;l=gaussian_filter(np.where(a,im[...,:3]@np.array([.30,.59,.11],np.float32),0),1.3)/np.maximum(gaussian_filter(a.astype(np.float32),1.3),.2);b=a&(l>L0);b=cv2.morphologyEx(b.astype(np.uint8),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)))>0
    n,L=cv2.connectedComponents(b.astype(np.uint8));t=np.bincount(L.ravel());t[0]=0;b=L==t.argmax();f=~b;m=np.zeros((f.shape[0]+2,f.shape[1]+2),np.uint8);q=np.pad(f,1,constant_values=True).astype(np.uint8);n,L=cv2.connectedComponents(q);out=(L==L[0,0])[1:-1,1:-1];k=~out;k=cv2.morphologyEx(k.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8));k=np.clip(gaussian_filter((cv2.dilate(k,np.ones((3,3),np.uint8)) if fat else k).astype(np.float32),.8)*1.6-.3,0,1)
    o=p['im'].copy();o[...,3]=(o[...,3]*k).astype(o.dtype);return {**p,'im':o}
for n in('hkL_FR','hkR_FR','gr_FA','gr_SA','gr_BA'):D[n]=bare(D[n],50.,False) if n[:2]=='hk' else bare(D[n])
def snip(n,*Q):      # 이웃 조각에서 딸려 온 토막을 자른다(조각 칸)
    p=D[n];m=np.zeros(p['im'].shape[:2],np.uint8)
    for q in Q:cv2.fillPoly(m,[np.array(q,np.int32)],1)
    o=p['im'].copy();o[...,3]=(o[...,3]*np.clip(1-gaussian_filter(m.astype(np.float32),.8)*1.3,0,1)).astype(o.dtype);D[n]={**p,'im':o}
snip('hkR_FR',[(0,170),(35,176),(35,247),(0,247)],[(52,149),(79,152),(112,159),(104,175),(80,189),(48,197),(40,188)],[(110,224),(134,209),(155,201),(218,150),(218,247),(105,247)],[(182,118),(218,118),(218,155),(176,152)])
snip('hkL_FR',[(0,78),(15,80),(29,106),(44,128),(54,150),(0,155)],[(187,161),(227,148),(227,196),(168,196),(170,176)])
snip('gr_FA',[(221,96),(262,90),(262,135),(219,130)],[(230,222),(268,222),(268,285),(247,262)],[(208,262),(230,266),(238,294),(206,294)])
snip('skB_FA',[(78,168),(150,176),(188,214),(192,352),(78,352)],[(0,238),(96,238),(96,414),(0,414)])
def jag(P,Q,n,d,seed=1):
    """P→Q 를 해진 천 끝처럼: 홀수 점마다 d 쪽으로 이가 나온다"""
    rs=np.random.RandomState(seed);P,Q,d=(np.array(x,float) for x in(P,Q,d));o=[P]
    for i in range(1,2*n):t=(i+rs.uniform(-.28,.28))/(2*n);o.append(P+(Q-P)*t+(d*rs.uniform(.6,1.25) if i%2 else d*rs.uniform(-.25,.1)))
    return [tuple(x) for x in o+[Q]]
def snips(n,*Q):      # 320칸에 맞춘 그림에서 잰 자리
    h,w=D[n]['im'].shape[:2];s=min(320/w,320/h,2.2);snip(n,*[[(x/s,y/s) for x,y in q] for q in Q])
def snipw(n,*Q):x0,y0=D[n]['x0'],D[n]['y0'];snip(n,*[[(x-x0,y-y0) for x,y in q] for q in Q])      # 원화 칸
snipw('mD_SA',[(456,584),(478,584),(492,580),(510,562),(528,564),(545,550),(565,544),(585,536),(600,534),(612,524),(640,522),(665,527),(692,534),(692,612),(456,612)])
snipw('mE_S',[(556,664),(584,664),(598,690),(594,712),(566,712)])
snips('t1_F',[(100,235),(118,238),(98,314),(34,314),(40,290),(60,262)])
snips('t2_F',[(191,232),(212,262),(239,282),(245,322),(180,322),(180,245)])
snips('t1_FR',[(84,235),(136,212),(136,302),(88,298)])
snips('t2_FA',jag((88,228),(228,318),6,(2,17),3)+[(228,330),(80,330)])
snips('t1_B',[(100,279),(130,267),(168,255),(164,312),(92,312)])
snips('mG_F',[(81,238),(101,258),(136,278),(161,298),(198,268),(198,322),(78,322)])
snips('skB_F',[(-4,112)]+jag((63,120),(58,250),5,(-9,13),5)+[(-4,252)],[(324,170)]+jag((300,170),(262,252),4,(12,12),7)+[(324,254)])
for n,p in D.items():
    if n[:2]!='cr':D[n]={**p,'im':tune(p['im'],*LAY[n.rsplit('_',1)[0]])}
for n,p in D.items():      # 조각에서 떨어져 나온 작은 섬을 지운다(떠 있는 점)
    a=p['im'][...,3]>70;k_,L_=cv2.connectedComponents(a.astype(np.uint8));t_=np.bincount(L_.ravel());t_[0]=0;s_=np.isin(L_,np.nonzero(t_<max(40,.05*t_.max()))[0])&(L_>0)
    if s_.any():o=p['im'].copy();o[...,3]=(o[...,3]*(1-cv2.dilate(s_.astype(np.uint8),np.ones((5,5),np.uint8))*(~(a&~s_)))).astype(o.dtype);D[n]={**p,'im':o}
def lift(im,g=.86,top=1.45,fog=.030):   # 어두운 방에서도 갈기 속이 검은 덩어리로 뭉치지 않게 가장 어두운 곳만 조금 올린다
    c=im[...,:3].astype(np.float32)/255;L=np.maximum(c@np.array([.30,.59,.11],np.float32),1e-3);k=np.minimum(L**(g-1),top);k=1+(k-1)*np.clip((L-.03)/.06,0,1)*np.clip((.62-L)/.30,0,1);f=fog*np.clip(1-L/.22,0,1);o=im.copy();o[...,:3]=np.clip((c*k[...,None]+f[...,None]*np.array([1.05,.92,1.12],np.float32))*255+.5,0,255).astype(im.dtype);return o
def strip(n,a,b,w,L=96,prof=None):
    """원화 a(뿌리)→b(끝) 를 세로로 편 잎 조각"""
    p=D[n];a=np.array(a,float)-[p['x0'],p['y0']];b=np.array(b,float)-[p['x0'],p['y0']];d=b-a;l=np.linalg.norm(d);d/=l;e=np.array([-d[1],d[0]]);W_=int(round(w*2*L/l));y,x=np.mgrid[0:L,0:W_].astype(np.float32);P_=a+d*((y+.5)/L*l)[...,None]+e*((x+.5-W_/2)*l/L)[...,None]
    c=cv2.remap(p['im'].astype(np.float32),P_[...,0].astype(np.float32),P_[...,1].astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);m=np.clip(c[...,3]/255*1.6-.3,0,1);v=(y+.5)/L;u=np.abs((x+.5)/W_*2-1);r=np.interp(v,*(prof or ([0,.10,.45,.8,1.],[.15,.75,.95,.6,.04])));m=m*np.clip((r-u)*W_*.5+.5,0,1);return np.clip(c[...,:3],0,255),m
def shard(n,L=64):
    p=D[n];im=p['im'];a=im[...,3]>200;ys,xs=np.where(a);y0,y1,x0,x1=ys.min(),ys.max(),xs.min(),xs.max();c=im[y0:y1,x0:x1];W_=int(L*c.shape[1]/c.shape[0]);c=cv2.resize(c,(W_,L),interpolation=cv2.INTER_AREA);return c[...,:3],np.clip(c[...,3]/255,0,1)
def glow(L=170):
    """수정과 균열의 빛: 콘셉트 가슴 균열(V 비늘이 겹친 보랏빛 기둥)을 부채꼴로 여덟 갈래(긴 것과 짧은 것)로 돌려 붙인 수정의 반짝임. 밝기는 원화의 결 그대로"""
    from piece import dense
    p=pickle.load(open([f for f in __import__('glob').glob(OUT9+'/cache/torso_S_*.pkl')][0],'rb'));q=p['im'];y,x=np.mgrid[0:L,0:L].astype(np.float32);u=(x+.5)/L*2-1;v=(y+.5)/L*2-1;r=np.hypot(u,v);r0=r;n=8;A9=(np.arctan2(v,u)+math.pi/n+math.pi/2)%(2*math.pi);k9=np.floor(A9/(2*math.pi/n)).astype(int)%n;th=A9%(2*math.pi/n)-math.pi/n;r=r/np.array([1.,.40,.66,.40,1.,.40,.66,.40])[k9];yy=478+r*205-p['y0'];xx=664-r*9+np.sin(th)*r*95*1.0-p['x0']
    c=cv2.remap(q[...,:3].astype(np.float32),xx.astype(np.float32),yy.astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);l=gaussian_filter(np.clip((c@np.array([.4,.2,.4],np.float32)-26)/92,0,1),.6);core=np.exp(-(r/.17)**2);sp=np.exp(-(np.abs(th)/(math.pi/n)/np.clip(.40-.34*r,.06,1))**2);a=np.clip((.26+.74*l)*sp*np.clip(1-r,0,1)**.8*.95+.80*np.exp(-(r0/.13)**2)+.42*np.exp(-(r0/.36)**2),0,1)*np.clip((1-r0)/.12,0,1)
    k=np.clip(core*1.0+l*.35,0,1)[...,None];return np.clip(np.array([132,48,255.])*(1-k)+np.array([222,164,255.])*k,0,255),a
FE=dict(fe0=(*strip('mC_S',(330,620),(262,728),24),.36),fe1=(*strip('mB_S',(470,520),(345,562),20),.34),fe2=(*strip('mF_S',(735,520),(812,600),16),.28),fe3=(*strip('t1_S',(225,625),(122,655),13),.30),fe4=(*strip('mE_S',(520,690),(450,712),12),.22),fe5=(*strip('mA_S',(480,460),(395,500),14),.20),sh0=(*shard('crL1_S'),.17),sh1=(*shard('crL2_S',48),.12),sh2=(*shard('crL3_S',40),.085),bk0=(*strip('hkL_S',(125,850),(255,926),13),.30))
for n,(c,m,h) in FE.items():at.put(n,c.astype(np.uint8),m)
def slash(W_=150,H_=120):
    """뿌리 손이 지나간 자취: SA 원화 큰 뿌리 손의 밝은 결을 길이로 문질러 붓털 줄로"""
    p=D['gr_SA'];a=np.array((760,568.))-[p['x0'],p['y0']];b=np.array((900,770.))-[p['x0'],p['y0']];im=p['im'];rs=np.random.RandomState(5);row=[]
    for i in range(H_):
        u=i/(H_-1);q=a+(b-a)*u;x=np.clip(np.arange(-26,27)+q[0],0,im.shape[1]-1).astype(int);r=im[int(np.clip(q[1],0,im.shape[0]-1)),x];w=r[:,3:]>200;row.append((r[:,:3]*w).sum(0)/max(w.sum(),1))
    row=gaussian_filter1d(np.array(row),1.2,axis=0);L=row.mean(1);row=row*np.clip(70/np.maximum(L.mean(),1),.8,2.4);t=np.arange(W_)/(W_-1);en=gaussian_filter1d(rs.rand(H_),2.2);en=(en-en.min())/(en.max()-en.min());A=np.zeros((H_,W_))
    for i in range(H_):A[i]=np.clip((t-(.02+.72*en[i]))/.30,0,1)**.8*(.45+.55*np.clip((L[i]-L.min())/(np.ptp(L)+1e-6),0,1))
    A*=np.clip((1-t)/.05+.55,0,1)[None]*np.clip(np.minimum(np.arange(H_),H_-1-np.arange(H_))/10.,0,1)[:,None];c=np.clip(np.repeat(row[:,None],W_,1)*np.array([1.10,.98,1.16]),0,255);return c[:,::-1].transpose(1,0,2),A[:,::-1].T      # 세로가 지나온 길(위가 지금), 가로가 손목→발톱 끝
from scipy.ndimage import gaussian_filter1d
GL=glow();at.put('glow',GL[0].astype(np.uint8),GL[1],lo=6);SL9=slash();at.put('slash',SL9[0].astype(np.uint8),SL9[1],lo=6)
C.put(D,scale);at.pack();H_=int(math.ceil((at.used+4)/64)*64);at.im=at.im[:H_];at.H=H_;at.im=lift(at.im);print('atlas',at.W,at.H)
# ================= 조각 달기 =================
ST=.0105;Z={v:{n:round(-.075+ST*i*(23/len(o))**.5,4) for i,n in enumerate(o)} for v,o in PCS.ORDER.items()}
def P(n,v,W,slot=None,z=None,sv=None,**k):
    q=f'{n}_{sv or v}'
    if q in D:C.plate(q,sv or v,slot if slot is not None else SLOT[v],Z[v].get(n,-.05) if z is None else z,W,**{**dict(gs=22*JV[sv or v]['PX']/335.),**k})
def suit(v):
    c=lambda *n:[b for m in n for b in C.pc[m] if b in C.pt[v]];S=v=='S'
    P('skB',v,['hips','chest','bL','bR'],rel=5,p=3,eps=16,gs=27*JV[v]['PX']/335.,fz=.004,rad=dict(bL=.45,bR=.45));P('base',v,['base','bL','bR'],rel=4,p=3,eps=14,fz=.004)
    P('torso',v,['hips','chest'] if v in('S','F','B') else {'chest':1.},rel=3,p=3,fz=.003);P('col',v,['chest','head'],rel=3,p=3,rad=dict(head=.35));P('head',v,{'head':1.},gs=19*JV[v]['PX']/335.)
    P('mA',v,['chest']+c('cA'),rel=3,p=3.2,eps=9,fz=.004)
    P('mB',v,['chest','hips']+c('cB' if v!='SR' else 'cC'),rel=3,p=3.2,eps=9,fz=.004)
    P('mC',v,(['hips']+c('cC')) if v!='SR' else ['chest','hips']+c('cB'),rel=3,p=3.2,eps=9,fz=.004)
    P('mD',v,{'chest':1.} if v=='SA' else ['chest','hips']+c('cB' if S else 'cF'),**({} if v=='SA' else dict(rel=3,p=3.2,eps=9)),fz=.004)      # 덮침(SA)의 목 밑 자락은 짧아 가슴에 붙인다(사슬에 달면 멎는 순간 뒤집힌다)
    P('mE',v,['hips']+c('cE'),rel=3,p=3.2,eps=9,fz=.004);P('mF',v,['chest','hips']+c('cF'),rel=3,p=3.2,eps=9,fz=.004);P('mG',v,['hips']+c('cG'),rel=3,p=3.2,eps=9,fz=.004)
    P('t1',v,['hips' if v!='SR' else 'chest']+c('tl'),rel=2,p=4,eps=6,gs=17);P('t2',v,['hips']+c('tr'),rel=2,p=4,eps=6,gs=17);P('t3',v,['hips']+c('ts'),rel=2,p=4,eps=6,gs=17)
    for s in 'LR':P('hk'+s,v,[f'hk{s}1',f'hk{s}2'],slot=MO.HOME if S else None,rel=3,p=4,gs=15)      # 옆모습의 두 갈고리는 따로 묶어, 조이는 순간 앞 원화(FR)의 굵은 갈고리로 바꿔 낀다
    if v[0]!='B':P('hdL',v,{'hdL':1.},gs=14)
    P('hdR',v,{'hdR':1.},gs=14)
    for i in(1,2,3,4):P(f'st{i}',v,{f'st{i}':1.},gs=13)
    if v=='FA':P('gr',v,['gr0','gr1'],rel=4,p=3.6,eps=8,gs=17,rad=dict(gr1=1.5))      # FA 의 손은 쉬는 자세(SA)와 반대로 굽어 손가락 뼈까지 섞으면 접힌다 → 팔뚝에 통째로
    elif v in('SA','BA'):P('gr',v,['chest','gr0','gr1','gr2'],rel=4,p=3.6,eps=8,gs=17,rad=dict(chest=.6))
    # 다른 원화에서 빌리는 수정 줄기(그 원화에는 가려져 안 그려진 것)
    for i,sv in {'FR':((2,'F'),(4,'F')),'FA':((2,'F'),(4,'F')),'BA':((2,'B'),(3,'B'))}.get(v,()):P(f'st{i}',v,{f'st{i}':1.},sv=sv,z=-.080,gs=13)
    for i in MO.HAS[v]:
        w={f'cr{i}':1.};s=i if i<4 else 2;zz=-.096
        a_,p_=C.mat('S',f'cr{s}');a4,p4=C.mat(v,f'cr{i}')
        crys(f'cr{s}_S',v,i,SLOT[v],zz,'cr')
def crys(n,v,i,slot,z,tag):
    """수정: 콘셉트의 조각을 수정 뼈 자리에 바로 단다(그 원화의 축에 맞춰)"""
    s=n[-3] if n[-3].isdigit() else n[2];q=D[n];Q9,h,F,uv=grid(q,13);X=VW['S'](Q9+np.array([q['x0'],q['y0']]));s=int([c for c in n if c.isdigit()][0]);a0,b0=C.pt['S'][f'cr{s}'];g=f'cr{i}';J0,T0=R.J[g][:2],R.T[g][:2];an=math.atan2(*(b0-a0)[::-1]);ar=math.atan2(*(T0-J0)[::-1]);k=JV['S']['PX']/372.
    L=np.array([0.,math.tan(EL)*z]);av=C.mat(v,g)[0];Y=J0-(T0-J0)/np.linalg.norm(T0-J0)*(.050+{('SA',2):.09}.get((v,i),0.))+(X-a0)@R2(ar-an).T*k+R2(-av)@L;N=normals(np.c_[Y,h],F)
    if N[:,2].sum()<0:F=F[:,[0,2,1]];N=-N
    C.M.add(np.c_[Y,np.full(len(Y),z)+h*KZ],F,at.uv(n,uv[:,0],uv[:,1]),[{g:1.}]*len(Y),N,(1.,)*3,0.,f'{tag}{i}_{v}',slot=slot)
for v in VS:suit(v)
for i in(1,2,3,4):crys(f'crL{i if i<4 else 2}_S','S' if i<4 else 'F',i,MO.LIT[f'cr{i}'],-.090,'lit')
for s_,z_ in(('L',.175),('R',.160)):C.plate(f'hk{s_}_FR','FR',MO.CLAW,z_,[f'hk{s_}1',f'hk{s_}2'],gs=17,rel=3,p=4,name=f'hk{s_}J_S')      # 몸 앞에서 맞물리는 위턱·아래턱
C.plate('gr_SA','SA',MO.ARM,-.115,['gr0','gr1','gr2'],gs=17,rel=4,p=3.6,eps=8,name='grB_SA')      # 등 뒤에서 솟는 큰 뿌리 손
print('꼭짓점',C.M.n,'면',sum(len(f) for f in C.M.F),'뼈',len(R.order),round(time.time()-t0,1),'초')
# ================= 동작·정보·저장 =================
if __name__=='__main__':
    P9,N,U,T,W,F=C.M.arrays();SL=np.concatenate(C.M.slot);r4=lambda a:[round(float(x),4) for x in a]
    for ti in C.M.TI:ti[:,:3]=np.clip(ti[:,:3]*.76,0,1)
    G=np.zeros(len(P9))
    for t,a,b in C.M.tag:
        if t[:3]=='lit':G[a:b]=.78
        elif t[:5]=='torso' and t[-1:]!='B':G[a:b]=.55
        elif t[:4]=='head' and t.split('_')[1] not in('B','BA'):G[a:b]=.28
        elif t[:2]=='gr':G[a:b]=.12
    C.M.SET=SL;C.M.GLOW=G;json.dump(C.M.tag,open(OUT9+'/tags.json','w'))
    lf=dict(w=7.6,c=6.0,g=0,wind=.40,gm=.25,max=30,up=.55,taper=.92,fl=.015);tn=dict(w=6.4,c=4.6,g=0,wind=.60,gm=.35,max=44,up=.70,taper=.94,fl=.02)
    NCH=list(CH2);CH=[dict(b=C.pc[n],**(tn if n[0]=='t' else {**lf,'max':18,'wind':.25} if n=='cA' else lf)) for n in NCH];RS={v:C.rests(v,CH) for v in VS}
    for v in('SR','SA','FR','FA','BA'):
        for q in RS[v].values():q['n']=1
    K=MO.Kin5(C,JV);clips,meta=MO.all_clips(K,RS,NCH);print('동작',len(clips),round(time.time()-t0,1),'초')
    X=dict(clips=meta,chains=CH,tails={n:r4(R.T[n]-R.J[n]) for c in CH for n in c['b']},rings=[],cols=[],kick={n:[0,s,0,w,z] for n,s,w,z in (('chest',.18,13,.32),('head',-.30,15,.24))},
        card=dict(rest=RS,keep='^hips',aim=.42,wind=dict(idle=.6,walk=1.2,death=.1,burst=2.2),grow=MO.GROW),paint=dict(puppet=1,card=1),hover=dict(r=.58,a=.40,y=.75),feathers=[[*r4([*at.uv(n,0.,0.),*at.uv(n,1.,1.)]),round(m.shape[1]/m.shape[0],3),round(h/.52,3)] for n,(c,m,h) in FE.items()])
    SU9,SH9=MO.fx(R,at);X['shed']=SH9;X['suns']=dict(uv=r4([*at.uv('glow',0.,0.),*at.uv('glow',1.,1.)]),clips=SU9,tint=[.74,.36,1.])
    d9=np.array(R.T['gr2'])-np.array(R.J['gr2']);X['blade']=dict(b='gr2',p=r4(d9*.18),q=r4(d9*1.0),window=.045,cap=.27,only=1,soft=dict(atk1=1.,atk2=.001,idle=.001,walk=.001,cast=.001,hit=.001,death=.001),head=[1.10,1.0,1.14],tail=[.62,.50,.80],strands=[dict(uv=r4([*at.uv('slash',.03,0.),*at.uv('slash',.97,1.)]),v=[.30,1.0],w=[.78,1.0],len=1.,a=.95),dict(uv=r4([*at.uv('slash',.03,0.),*at.uv('slash',.97,1.)]),v=[.05,.55],w=[.45,.70],len=.7,a=.5)])
    X['reach']={n:r4(R.T[n]-R.J[n]) for n in ['head','hkL2','hkR2','gr2','cr1','cr3']}
    b=io.BytesIO();Image.fromarray(at.im).save(b,'PNG',compress_level=1);Image.fromarray(at.im).save(OUT9+'/atlas.png',compress_level=1);pickle.dump(R,open(OUT9+'/rig.pkl','wb'))
    os.makedirs(OUT9+'/out',exist_ok=True);print(glb(OUT9+'/out/root.glb',R,C.M,b.getvalue(),clips,X),round(time.time()-t0,1),'초')
