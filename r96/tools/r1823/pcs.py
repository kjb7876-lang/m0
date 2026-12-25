"""병원 심부의 집도의 조각: 나눈 번호 그림 + 뼈 자리 → 관절 조각. 관절마다 뒤에 깔린 쪽 조각의 속을 같은 원화 결로 저절로 메운다.
메스는 가장 또렷한 한 자루(ST), 등 뒤의 팔은 집게·톱(SA)과 맨손(FO) 세 벌만 떠서 모든 원화가 나눠 쓴다. 앞을 보는 원화(FR·FO·FA)는 F 의, 뒤를 보는 원화(BR·BA)는 B 의, ST 는 SA 의 앞치마와 다리를 쓴다"""
from paths23 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9]
import seg as SG
from piece import *
cv2.setNumThreads(1)
from joints import V as JV,ARM
import os,math
PIC={};LAB={}
def pic(v):
    if v not in PIC:PIC[v]=SG.art(v)
    return PIC[v]
def lab(v,n):
    if v not in LAB:z=np.load(OUT9+f'/{v}_lab.npz');LAB[v]=([str(x) for x in z['n']],z['l'])
    a,l=LAB[v];return l==a.index(n)
def mid(p,q,t=.5):return (p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t)
def quad(p,q,w0,w1):
    """p→q 를 잇는 띠(양끝 너비)"""
    p,q=np.array(p,float),np.array(q,float);d=q-p;d/=max(np.linalg.norm(d),1e-6);n=np.array([-d[1],d[0]]);return [tuple(p-n*w0),tuple(p+n*w0),tuple(q+n*w1),tuple(q-n*w1)]
def wrist(v,s,d=20):
    """손목 이음: 뒤에 깔린 아래팔을 손 속으로 d 칸 이어 둔다. 손목이 꺾여도 틈으로 바닥이 비치지 않는다"""
    A,B=lab(v,'fore'+s),lab(v,'hand'+s);z=B&(edt(~A)<=d*JV[v]['PX']/400+4)&(edt(B)>2.5);z=cv2.morphologyEx(z.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8));c,_=cv2.findContours(z,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    return [[tuple(map(float,q[0])) for q in k[::6]] for k in c if len(k)>40]
def knob(v,A,B,c,r,c0=None):
    """관절 덮개: c 둘레 r 칸의 동그라미를 A 의 그림에서 A∪B 윤곽 안쪽으로만 넓힌다. 그려진 자세에서는 밖으로 나오지 않고, 굽으면 벌어지는 틈을 메운다"""
    U=np.zeros_like(lab(v,A[0]));a=U.copy()
    for x in A:a|=lab(v,x);U|=lab(v,x)
    for x in B:U|=lab(v,x)
    U=cv2.morphologyEx(U.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((7,7),np.uint8))>0;yy,xx=np.mgrid[:U.shape[0],:U.shape[1]];k=r*JV[v]['PX']/400;c0=c if c0 is None else c0;dx,dy=c[0]-c0[0],c[1]-c0[1];t=np.clip(((xx-c0[0])*dx+(yy-c0[1])*dy)/max(dx*dx+dy*dy,1e-6),0,1);z=U&(np.hypot(xx-c0[0]-t*dx,yy-c0[1]-t*dy)<k)&~cv2.erode(a.astype(np.uint8),np.ones((5,5),np.uint8)).astype(bool)
    z=cv2.morphologyEx(z.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8));q,_=cv2.findContours(z,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    return [[tuple(map(float,x[0])) for x in t[::5]] for t in q if len(t)>30]
CUT=[(v,s) for v in ('S','SR','SA','ST','SH','H','F','FR','FO') for s in 'RL' if v[0]=='F' or s=='R']
def shoulder(v,s,r0=30,r1=44,t1=.35):
    """팔 그림에서 어깨 둘레 밖으로 삐져나온 끝(깃·끈·살): 팔이 돌 때 가시처럼 튀어나오므로 몸통에 남긴다"""
    J=JV[v];k=J['PX']/400.;m=lab(v,'arm'+s);yy,xx=np.mgrid[:m.shape[0],:m.shape[1]];c,e=J['sh'+s],J['el'+s];dx,dy=e[0]-c[0],e[1]-c[1];L=math.hypot(dx,dy);X,Y=xx-c[0],yy-c[1];t=(X*dx+Y*dy)/L**2;d=np.where(t<0,np.hypot(X,Y),np.abs(X*dy-Y*dx)/L);return m&(t<t1)&(d>(r0+(r1-r0)*np.clip(t/t1,0,1))*k)
def give(p,v):
    """팔에서 뗀 어깨 끝을 몸통 조각에 원화 그대로 얹는다"""
    m=np.zeros(pic(v).shape[:2],bool)
    for a,s in CUT:
        if a==v and 'arm'+s in SG.ALL[v]:m|=shoulder(v,s)
    m=cv2.dilate(m.astype(np.uint8),np.ones((5,5),np.uint8)).astype(bool)&(lab(v,'torso')|np.logical_or.reduce([lab(v,'arm'+s) for s in 'RL' if 'arm'+s in SG.ALL[v]]))&(pic(v)[...,3]>200)
    if not m.any():return p
    h,w=p['im'].shape[:2];ys,xs=np.where(m);x0,y0=min(p['x0'],xs.min()-3),min(p['y0'],ys.min()-3);x1,y1=max(p['x0']+w,xs.max()+4),max(p['y0']+h,ys.max()+4);P=((p['y0']-y0,y1-p['y0']-h),(p['x0']-x0,x1-p['x0']-w))
    im=np.pad(p['im'],P+((0,0),));u=np.pad(p['u'],P);H=np.pad(p['h'],P);q=m[y0:y1,x0:x1]&((im[...,3]<128)|(u>0));al=cv2.GaussianBlur(q.astype(np.float32),(0,0),.7);im[...,:3]=np.where(q[...,None],pic(v)[y0:y1,x0:x1,:3],im[...,:3]);im[...,3]=np.maximum(im[...,3],np.where(q,np.maximum(al,.6),al*(im[...,3]>0))*255);u=np.where(q,0,u);l,n=cc((im[...,3]>40),np.ones((3,3)))
    if n>1:z=np.bincount(l.ravel());z[0]=0;o=(l!=z.argmax())&(l>0);im[...,3][cv2.dilate(o.astype(np.uint8),np.ones((5,5),np.uint8)).astype(bool)&(l!=z.argmax())]=0;u[o]=0     # 떨어진 부스러기는 버린다
    return {**p,'im':im.astype(np.float32),'u':u.astype(np.float32),'h':H.astype(np.float32),'x0':int(x0),'y0':int(y0)}
ROOT=dict(raA=[(544,330),(546,320),(553,311),(566,304),(584,298),(600,290),(616,281),(630,272),(640,267),(652,271),(658,280),(654,290),(644,297),(630,301),(614,306),(600,312),(590,321),(584,333),(576,343),(564,348),(552,346)],
    raB=[(550,372),(553,358),(560,348),(572,344),(586,345),(600,350),(614,355),(634,361),(650,362),(662,368),(666,378),(658,386),(642,384),(622,381),(604,380),(592,384),(582,392),(572,399),(560,394)],
    stub=[(538,322),(546,308),(558,300),(574,297),(588,300),(594,314),(590,330),(584,345),(592,358),(592,378),(584,394),(577,406),(568,412),(558,404),(551,390),(545,374),(546,356),(537,342)])
FLAP=('S','SH','H')      # 뒷자락이 앞치마 끝에 바로 붙어 있는 원화: 앞치마 밑으로 이어 깐다
LOW=('skF','skB','thighR','shinR','footR','shinL','footL')
SHARE=('ST','FR','FO','FA','BR','BA')       # 앞치마와 다리를 빌려 쓰는 원화
DROP={f'wpn_{v}' for v in JV if v!='ST'}|{f'{p}_F' for p in ('shinL','footL')}|{f'{n}_{v}' for v in SHARE for n in LOW}|{'skB_F'}
_TB={}
def table(v):
    if v not in _TB:_TB[v]=table_(v)
    return _TB[v]
def table_(v):
    J=dict(JV[v]);k=J['PX']/400.;names=list(SG.ALL[v]);T={};r=lambda x:x*k
    def put(n,L,**o):
        if all(x in names for x in L):T[n]=(L,dict(dict(PX=J['PX'],open=1,q=1,dark=.66,fade=26*k+6,inner=1),**o))
    ring=lambda p,q:[[(p[0]+r(q)*math.cos(t),p[1]+r(q)*math.sin(t)) for t in np.linspace(0,2*np.pi,24,endpoint=False)]]
    put('head',['head'],R=r(52),D=.12,open=2)
    un=[quad(mid(J['neck'],J['top'],.10),mid(J['neck'],J['chest'],.75),r(30),r(52))]+([quad(mid(J['neck'],J['top'],.32),J['neck'],r(13),r(16))] if v[0]=='B' else [])   # 옷깃 안쪽 그늘
    for s in 'RL':
        if 'arm'+s in names:un.append(quad(mid(J['sh'+s],J['chest'],.24),mid(J['sh'+s],J['belly'],.58),r(19),r(26)))
    un.append(quad(mid(J['belly'],J['chest'],.10),mid(J['waist'],J['hip'],.62),r(50),r(56)))
    yb=J['belly'][1]+r(12);put('torso',['torso'],R=r(80),D=.15,under=un,dark=.78,open=2,recol=[([(0,0),(1024,0),(1024,yb),(0,yb)],(148,174,168) if v=='SA' else (122,147,143),.30)] if v[0]!='B' else ())
    put('skF',['skF'],R=r(64),D=.07,open=2,dark=.7)
    put('skB',['skB'],R=r(40),D=.04,open=2,dark=.62 if v not in FLAP else .8,**(dict(under=[[J['cB'][1],(J['c0'][1][0]+r(18),J['c0'][1][1]),(J['c0'][3][0]+r(18),J['c0'][3][1]-r(16)),(J['cB'][3][0]+r(5),J['cB'][3][1]-r(6))]],maxl=235.) if v in FLAP else {}))
    for s in 'RL':
        AF='arm'+s in names and 'fore'+s in names
        put('arm'+s,['arm'+s],R=r(40),D=.08,under=([quad(mid(J['shL'],J['elL'],-.16),mid(J['shL'],J['elL'],.95),r(25),r(27))] if (v,s)==('FA','L') else [quad(mid(J['sh'+s],J['el'+s],-.05),mid(J['sh'+s],J['el'+s],.32),r(24),r(18))] if v[0]=='B' and (v,s)!=('BR','R') else [])+knob(v,['arm'+s],['fore'+s],J['el'+s],27,mid(J['sh'+s],J['el'+s],.5)) if AF else [quad(mid(J['sh'+s],J['el'+s],.62),mid(J['sh'+s],J['el'+s],1.02),r(17),r(16))],dark=.93,maxl=235.,q=0,**(dict(seam=ring(J['sh'+s],40)) if (v,s) in CUT else {}),**(dict(recol=[(None,(146,172,166),.45)]) if (v,s)==('FA','L') else dict(recol=[(None,None,.5)]) if v[0]=='B' and (v,s)!=('BR','R') else {}))
        put('fore'+s,['fore'+s],R=r(28),D=.06,under=(wrist(v,s,14) if 'fore'+s in names and 'hand'+s in names else [])+(knob(v,['fore'+s],['arm'+s],J['el'+s],27) if AF and (v,s)!=('FA','R') else []),dark=.93,maxl=235.,q=0)
        put('hand'+s,['hand'+s],R=r(20),D=.04,dark=.66,seam=ring(J['wr'+s],24),open=0)
        put('thigh'+s,['thigh'+s],R=r(40),D=.08,under=[quad(mid(J['hp'+s],J['kn'+s],-.05),mid(J['hp'+s],J['kn'+s],1.0),r(34),r(28))],dark=.72)
        put('shin'+s,['shin'+s],R=r(30),D=.07,under=[quad(mid(J['kn'+s],J['an'+s],-.06 if v!='B' else -.42),mid(J['kn'+s],J['an'+s],.80),r(27),r(17))],dark=.72)
        put('foot'+s,['foot'+s],R=r(24),D=.05,open=3,caps=[(*mid(J['an'+s],J['to'+s],.06),r(15)),(*mid(J['an'+s],J['kn'+s],.10),r(14))],dark=.62)
    if v=='ST':
        a,b=np.array(J['wpn'][0],float),np.array(J['wpn'][1],float);d=(b-a)/np.linalg.norm(b-a);put('wpn',['wpn'],R=r(14),D=.02,q=0,under=[quad(tuple(a-d*r(78)),tuple(a+d*r(62)),r(7.5),r(7.0))],dark=.8,open=0,maxl=190)
    for c,(w,px,ro,el,wr,tp) in ARM.items():
        if w!=v or c=='D':continue
        L=['ba'+c,'bf'+c,'bh'+c]
        put('ba'+c,['ba'+c],R=r(16),D=.035,under=[quad(mid(ro,el,-.10),mid(ro,el,.10),r(17),r(15))]+knob(v,L[:1],L[1:2],el,17),dark=.9,maxl=235.,open=0)
        put('bf'+c,['bf'+c],R=r(14),D=.03,under=knob(v,L[1:2],L[:1],el,17)+knob(v,L[1:2],L[2:],wr,13),dark=.9,maxl=235.,open=0)
        put('bh'+c,['bh'+c],R=r(12),D=.022,open=0,dark=.9,maxl=235.,under=knob(v,L[2:],L[1:2],wr,12))
    if v=='B':   # 등에서 돋은 살과 윗마디(등을 볼 때 쓰는 뿌리), 왼쪽 등에 거울로 붙일 살 자리
        for n,P in ROOT.items():T[n]=([],dict(PX=J['PX'],open=0,q=0,dark=.8,R=r(16),D=.03,poly=P,seam=[P] if n=='stub' else [[q for q in P if q[0]<586]]))
    return T
EDIT={}   # {(원화, 조각): 덧붙일 설정}
if os.path.exists(HERE9+'/edit.py'):exec(open(HERE9+'/edit.py').read())
def sharp(p,k):
    """두 배 키운 원화라 흐릿하다: 조각 안쪽만 살짝 또렷하게"""
    im=p['im'];a=im[...,3:]/255;c=im[...,:3]*a;b=cv2.GaussianBlur(c,(0,0),1.3);w=cv2.GaussianBlur(a,(0,0),1.3);w=w[...,None] if w.ndim==2 else w;b=b/np.maximum(w,1e-3);im[...,:3]=np.clip(im[...,:3]+(im[...,:3]-b)*k*np.clip(a*1.4-.4,0,1),0,255);return p
def get(v,n):
    L,k=table(v)[n];k=dict(k);k.update(EDIT.get((v,n),{}));own=np.zeros(pic(v).shape[:2],bool);rc=k.pop('recol',())
    for q in L:own|=lab(v,q)
    if n[:3]=='arm' and (v,n[3]) in CUT:own&=~shoulder(v,n[3])
    if 'poly' in k:P=k.pop('poly');own=(poly(P,own.shape)>.5)&(pic(v)[...,3]>120)
    ext=k.pop('ext',18);ks=k.pop('ks',.45)
    if n[:4]=='fore' and 'hand'+n[4] in SG.ALL[v] and ext:   # 손목: 손 그림의 앞머리를 아래팔도 함께 가져 손이 돌아도 이음선이 보이지 않게
        own|=lab(v,'hand'+n[4])&(edt(~own)<=ext*JV[v]['PX']/400+2);own=cv2.morphologyEx(own.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((7,7),np.uint8))>0
    if n[:4]=='foot':e=int(3*JV[v]['PX']/400+.5);own=cv2.morphologyEx(own.astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*e+1,2*e+1)))>0   # 발 옆에 붙은 땅 그림자 선을 뗀다
    a=pic(v);g=k.pop('gain',None);k.setdefault('sat0',1.);k.setdefault('desat',.06);lk=k.pop('like',None);hl=k.pop('heal',())
    if lk:   # 원화마다 다른 빛깔을 같은 결의 또렷한 조각에 맞춘다(밝기 결은 살리고 평균과 폭만 옮긴다)
        q=lambda x,m:cv2.cvtColor(np.clip(x[m][:,:3],0,255).astype(np.uint8)[None],cv2.COLOR_RGB2LAB)[0].astype(np.float32);A,Bq=q(a,own),q(pic(lk[0]),lab(*lk));ink=lambda z:z[z[:,0]>34];m0,s0,m1,s1=ink(A).mean(0),ink(A).std(0),ink(Bq).mean(0),ink(Bq).std(0);w=np.clip((A[:,:1]-14)/26,0,1);N=(A-m0)*np.clip(s1/np.maximum(s0,1),.7,1.7)+m1;N=A*(1-w)+N*w;a=a.copy();a[own,:3]=cv2.cvtColor(np.clip(N,0,255).astype(np.uint8)[None],cv2.COLOR_LAB2RGB)[0]
    if g:a=a.copy();a[...,:3]=np.clip(a[...,:3]*np.array(g),0,255)
    def shift(P,x,y):return [[(a-x,b-y) for a,b in q] for q in P]
    if not k.get('hole') and not k.get('ucopy') and k.get('away') is None and not callable(k.get('clean')) and n[:5]!='torso':   # 조각 둘레만 잘라 빠르게
        ys,xs=np.where(own);B=[(xs.min(),ys.min()),(xs.max(),ys.max())]+[q for m in('under','fillp','add') for P in k.get(m,()) for q in P]+[(x+s9*r9,y+s9*r9) for x,y,r9 in k.get('caps',()) for s9 in(-1,1)];B=np.array(B,float);x0,y0=np.maximum(B.min(0)-96,0).astype(int);x1,y1=np.minimum(B.max(0)+97,1024).astype(int)
        for m in('under','fillp','add','drop','seam','keep','qsrc'):
            if k.get(m):k[m]=shift(k[m],x0,y0)
        if k.get('caps'):k['caps']=[(x-x0,y-y0,r9) for x,y,r9 in k['caps']]
        p=make(a[y0:y1,x0:x1],own[y0:y1,x0:x1],name=f'{n}_{v}',**k);p['x0']+=int(x0);p['y0']+=int(y0)
    else:p=make(a,own,name=f'{n}_{v}',**k)
    for P in hl:   # 메운 자리에 따라온 부스러기를 둘레 결로 지운다
        im=p['im'];q=poly([(x-p['x0'],y-p['y0']) for x,y in P],im.shape[:2])>.5;c=im[...,:3];im[...,:3]=np.where((q&(im[...,3]>8))[...,None],cv2.inpaint(np.clip(c,0,255).astype(np.uint8),(q&(im[...,3]>8)).astype(np.uint8),4,cv2.INPAINT_TELEA),c)
    for P,rgb,kc in rc:   # 가려졌던 속을 수술복 옥색 그늘로 물들인다(결은 옅게 남긴다)
        im=p['im'];q=(poly([(x-p['x0'],y-p['y0']) for x,y in P],im.shape[:2])>.5)&(p['u']>0) if P else p['u']>0;e=edt(im[...,3]>120);q9=q&(e>3.2)
        if rgb is None:o9=(p['u']<=0)&(im[...,3]>200);z9=im[o9][:,:3];rgb=z9[z9.mean(1)>85].mean(0)*.93      # 제 그림의 천 빛깔 그대로
        if q9.any():L=im[...,:3]@np.array([.30,.59,.11]);m=L[q9].mean();t=np.array(rgb,float);Lt=t@np.array([.30,.59,.11]);n9=np.clip((Lt+(L-m)*kc)/Lt,.4,1.35)[...,None]*t;w9=cv2.GaussianBlur(q.astype(np.float32),(0,0),1.)[...,None]*np.clip((e-1.5)/3,0,1)[...,None];im[...,:3]=im[...,:3]*(1-w9)+n9*w9
    return sharp(p,ks) if ks else p
import hashlib,pickle
os.makedirs(OUT9+'/cache',exist_ok=True);CODE=open(HERE9+'/../r1592/piece.py','rb').read()
def oldkey(v,n):
    """몸통·앞치마·머리·손·다리: 처음 지은 것(풀빛을 지우기 전)의 열쇠"""
    return OLD.get(f'{n}_{v}')
OLD=pickle.load(open(OUT9+'/old.pkl','rb')) if os.path.exists(OUT9+'/old.pkl') else {}
def edge(p):
    """가장자리에 남은 풀빛을 지운다"""
    im=p['im'];e=cv2.distanceTransform((im[...,3]>128).astype(np.uint8),cv2.DIST_L2,5);w=np.clip((5.5-e)/2.5,0,1);G=np.minimum(im[...,1],np.maximum(im[...,0],im[...,2])+1);im[...,1]=im[...,1]*(1-w)+G*w;return p
def trim(p,v):
    """몸통: 팔에 가려졌던 어깨 속을 좁히고, 속살은 앞치마 빛이 아니라 수술복 옥색 그늘로"""
    J=JV[v];k=J['PX']/400.;im=p['im'];h,w=im.shape[:2];s=lambda P:[(x-p['x0'],y-p['y0']) for x,y in P];yb=J['belly'][1]+12*k;yy=np.mgrid[:h,:w][0]+p['y0'];keep=np.zeros((h,w),bool)
    un=[quad(mid(J['neck'],J['top'],.10),mid(J['neck'],J['chest'],.75),30*k,46*k)]+[quad(mid(J['sh'+q],J['chest'],.24),mid(J['sh'+q],J['belly'],.58),19*k,26*k) for q in 'RL']+[quad(mid(J['belly'],J['chest'],.30),mid(J['waist'],J['hip'],.62),50*k,56*k)]
    for P in un:keep|=poly(dense(s(P)),(h,w))>.5
    if v=='H':keep|=np.mgrid[:h,:w][1]+p['x0']<J['chest'][0]-6*k      # 먼 쪽 어깨 속은 좁게(소매가 바로 이어져 보이게)
    elif v not in('S','F'):keep[:]=True
    f=p['u']>0;f=cv2.dilate(f.astype(np.uint8),np.ones((5,5),np.uint8))>0;own=(im[...,3]>120)&(p['u']<=0);cut=f&~keep&~cv2.erode(own.astype(np.uint8),np.ones((3,3),np.uint8)).astype(bool)&(yy<yb+20*k);im[...,3]=np.where(cut,0,im[...,3]);p['u']=np.where(cut,0,p['u']);p['h']=np.where(cut,0,p['h'])
    q=(p['u']>0)&(yy<yb);L=im[...,:3]@np.array([.30,.59,.11]);rgb=(148,174,168) if v=='SA' else (122,147,143)
    e=edt(im[...,3]>120);q9=q&(e>3.2)
    if q9.any():m=L[q9].mean();t=np.array(rgb,float);Lt=t@np.array([.30,.59,.11]);n9=np.clip((Lt+(L-m)*.30)/Lt,.4,1.35)[...,None]*t;w9=cv2.GaussianBlur(q.astype(np.float32),(0,0),1.)[...,None]*np.clip((e-1.)/3,0,1)[...,None];w9=np.where(((p['u']<=0)&(im[...,3]>120))[...,None],np.minimum(w9,.35)*0,w9);im[...,:3]=im[...,:3]*(1-w9)+n9*w9
    d9=lambda m:cv2.dilate(m.astype(np.uint8),np.ones((5,5),np.uint8))>0;bd=cv2.GaussianBlur((d9(p['u']>0)&d9((p['u']<=0)&(im[...,3]>120))&(yy<yb)).astype(np.float32),(0,0),.8)[...,None];Lb=(im[...,:3]@np.array([.30,.59,.11]))[...,None];im[...,:3]=im[...,:3]*(1-bd)+np.minimum(Lb,96)*np.array([.92,1.03,1.0])*bd
    rim=np.clip(1-e/3.2,0,1)*(cv2.dilate(cut.astype(np.uint8),np.ones((7,7),np.uint8))>0);im[...,:3]=im[...,:3]*(1-rim[...,None])+INK*rim[...,None];return p
def one(q):
    v,n=q;f=oldkey(v,n)
    if f and os.path.exists(f) and n[:3] not in('arm','for') and n[:2] not in('ba','bf','bh') and not(n=='skB' and v in FLAP) and f'{n}_{v}' not in('torso_B','torso_BR','torso_BA','shinR_B','shinL_B','handR_FA'):
        p=pickle.load(open(f,'rb'));p=edge(p);return f'{n}_{v}',(give(trim(p,v),v) if n=='torso' and v[0]!='B' else p)
    L,k=table(v)[n];k={**k,**EDIT.get((v,n),{})};fn=k.get('clean');src=''
    if callable(fn):import inspect;src=inspect.getsource(fn)
    lh=hashlib.md5(b''.join(np.packbits(lab(v,x)).tobytes() for x in L)).hexdigest()
    h=hashlib.md5(CODE+repr(('su4',v,n,L,lh,sorted((a,b if not callable(b) else src) for a,b in k.items()))).encode()).hexdigest();f=OUT9+f'/cache/{n}_{v}_{h[:12]}.pkl'
    if os.path.exists(f):return f'{n}_{v}',pickle.load(open(f,'rb'))
    p=get(v,n);pickle.dump(p,open(f,'wb'));return f'{n}_{v}',p
def need(q):return f'{q[1]}_{q[0]}' not in DROP
def allp(vs=None):
    from multiprocessing import Pool
    Q=[q for q in ((v,n) for v in (vs or JV) for n in table(v)) if need(q)]
    with Pool(int(os.environ.get("NP","4"))) as p:D=dict(p.imap_unordered(one,Q,chunksize=1))
    return {f'{n}_{v}':D[f'{n}_{v}'] for v,n in Q}
if __name__=='__main__':
    import time;t=time.time();D=allp(sys.argv[2].split(',') if len(sys.argv)>2 else None);sheet(list(D.items()),sys.argv[1],z=float(sys.argv[3]) if len(sys.argv)>3 else .7);print(round(time.time()-t,1),'초',len(D),sum(p['im'].shape[0]*p['im'].shape[1] for p in D.values()))
